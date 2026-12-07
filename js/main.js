import { LAYER_META } from './config.js';
import { fetchGeoJSON } from './data.js';
import { WebGISMap } from './map.js';
import { WebGISUI } from './ui.js';

async function init() {
  let zonasiUserToggled = false;
  let allItems = [];
  let statsState = {
    wisataCount: 0,
    penginapanCount: 0,
    titikCount: 0,
    trackMeters: 0,
    zonasiFeatures: null
  };

  const ui = new WebGISUI({
    onZoomIn: () => mapCtrl.zoomIn(),
    onZoomOut: () => mapCtrl.zoomOut(),
    onResetView: () => mapCtrl.resetView(true),
    onSelectBasemap: (id) => mapCtrl.setBasemap(id),
    onPanelStateChange: (open) => {
      mapCtrl.setPanelOpenState(open);
    },
    onToggleLayer: async (key, visible) => {
      if (key === 'zonasi') zonasiUserToggled = true;
      await mapCtrl.setLayerVisible(key, visible);
    },
    onZonasiOpacityChange: (opacity) => {
      mapCtrl.setZonasiOpacity(opacity);
    },
    onPickListItem: (item) => {
      mapCtrl.selectItem(item, { fly: true });
    },
    onCloseDetail: () => {
      mapCtrl.clearSelection();
      if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    },
    onLocate: (btn) => {
      mapCtrl.locateUser({
        onStart: () => {
          btn.disabled = true;
          btn.classList.add('is-loading');
        },
        onSuccess: () => {
          btn.disabled = false;
          btn.classList.remove('is-loading');
          ui.showToast('Posisi perangkat berhasil ditemukan.');
        },
        onError: (msg) => {
          btn.disabled = false;
          btn.classList.remove('is-loading');
          ui.showToast(msg);
        }
      });
    }
  });

  const mapCtrl = new WebGISMap('map', {
    onCursorMove: (lat, lng) => ui.updateCursorCoords(lat, lng),
    onSelectItem: (item) => {
      ui.openDetail(item);
      history.replaceState(null, '', `#${item.id}`);
    },
    onLayersChanged: (activeKeys) => {
      ui.renderLegend(activeKeys);
    },
    onLayerForcedOn: (key) => {
      ui.syncLayerCheckbox(key, true);
    }
  });

  try {
    // Load lightweight core GeoJSON datasets in parallel (~100 KB total)
    const [wisataGeo, penginapanGeo, titikGeo, trackGeo, jalanGeo, sungaiGeo, pemukimanGeo, batasGeo] =
      await Promise.all([
        fetchGeoJSON(LAYER_META.wisata.file),
        fetchGeoJSON(LAYER_META.penginapan.file),
        fetchGeoJSON(LAYER_META.titik.file),
        fetchGeoJSON(LAYER_META.track.file),
        fetchGeoJSON(LAYER_META.jalan.file),
        fetchGeoJSON(LAYER_META.sungai.file),
        fetchGeoJSON(LAYER_META.pemukiman.file),
        fetchGeoJSON(LAYER_META.batas.file)
      ]);

    const wisataItems = mapCtrl.addPointCollection('wisata', 'wisata', wisataGeo);
    const penginapanItems = mapCtrl.addPointCollection('penginapan', 'penginapan', penginapanGeo);
    const titikItems = mapCtrl.addPointCollection('titik', 'titik', titikGeo);

    allItems = [...wisataItems, ...penginapanItems, ...titikItems];

    const { trackMeters } = mapCtrl.addStaticContextLayers({
      batas: batasGeo,
      pemukiman: pemukimanGeo,
      sungai: sungaiGeo,
      jalan: jalanGeo,
      track: trackGeo
    });

    ui.setItems({
      wisata: wisataItems,
      penginapan: penginapanItems,
      titik: titikItems
    });

    statsState = {
      wisataCount: wisataItems.length,
      penginapanCount: penginapanItems.length,
      titikCount: titikItems.length,
      trackMeters,
      zonasiFeatures: null
    };

    ui.renderLayerPanel(mapCtrl.activeLayerKeys, mapCtrl.zonasiOpacity);
    ui.renderLegend(mapCtrl.activeLayerKeys);
    ui.renderInfoStats(statsState);

    // Handle deep-link hash on initial load (e.g. #wisata-07)
    const initialHash = window.location.hash.replace(/^#/, '');
    if (initialHash) {
      const target = allItems.find((it) => it.id === initialHash);
      if (target) {
        mapCtrl.selectItem(target, { fly: true });
      }
    }

    // Async non-blocking load for Zonasi polygon (480 KB) so initial map paints immediately
    mapCtrl
      .ensureZonasiLayer()
      .then((zonasiData) => {
        if (LAYER_META.zonasi.defaultOn && !zonasiUserToggled) {
          mapCtrl.setLayerVisible('zonasi', true);
          ui.syncLayerCheckbox('zonasi', true);
        }
        statsState.zonasiFeatures = zonasiData.features;
        ui.renderInfoStats(statsState);
      })
      .catch(() => {
        ui.showToast('Layer zonasi gagal dimuat. Coba muat ulang halaman.');
      });
  } catch (err) {
    console.error(err);
    ui.showToast('Sebagian data peta gagal dimuat. Pastikan aplikasi dijalankan lewat server HTTP.');
  }
}

init();
