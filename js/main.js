import { LAYER_META } from './config.js';
import { fetchGeoJSON } from './data.js';
import { getInitialLang, saveLang, t } from './i18n.js';
import { WebGISMap } from './map.js';
import { WebGISUI } from './ui.js';

const THEME_STORAGE_KEY = 'rdhgstwn-theme';

function getInitialTheme() {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

function applyThemeToDOM(theme) {
  const isDark = theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute('content', isDark ? '#0a0a0b' : '#faf9f7');
  }
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage access errors
  }
}

async function init() {
  let currentTheme = getInitialTheme();
  let currentLang = getInitialLang();
  let zonasiUserToggled = false;
  let allItems = [];
  let statsState = {
    wisataCount: 0,
    penginapanCount: 0,
    titikCount: 0,
    trackMeters: 0,
    zonasiFeatures: null
  };

  const ui = new WebGISUI(
    {
      onZoomIn: () => mapCtrl.zoomIn(),
      onZoomOut: () => mapCtrl.zoomOut(),
      onResetView: () => mapCtrl.resetView(true),
      onSelectBasemap: (id) => mapCtrl.setBasemap(id),
      onToggleTheme: () => {
        currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
        applyThemeToDOM(currentTheme);
        mapCtrl.setTheme(currentTheme);

        // Smart sync between Minimal Light & Dark Matter basemaps while respecting manual Sat/Topo
        if (currentTheme === 'dark' && mapCtrl.currentBasemap === 'light') {
          mapCtrl.setBasemap('dark');
          ui.renderBasemapSwitcher('dark');
        } else if (currentTheme === 'light' && mapCtrl.currentBasemap === 'dark') {
          mapCtrl.setBasemap('light');
          ui.renderBasemapSwitcher('light');
        }
        ui.setTheme(currentTheme);
      },
      onChangeLang: (lang) => {
        if (lang === currentLang) return;
        currentLang = lang;
        saveLang(lang);
        mapCtrl.setLang(lang);
        ui.setLang(lang, {
          activeLayerKeys: mapCtrl.activeLayerKeys,
          zonasiOpacity: mapCtrl.zonasiOpacity,
          currentBasemap: mapCtrl.currentBasemap,
          statsState
        });
      },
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
            ui.showToast(t(currentLang, 'locateSuccess'));
          },
          onError: (msg) => {
            btn.disabled = false;
            btn.classList.remove('is-loading');
            ui.showToast(msg);
          }
        });
      }
    },
    { theme: currentTheme, lang: currentLang }
  );

  const mapCtrl = new WebGISMap(
    'map',
    {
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
    },
    { theme: currentTheme, lang: currentLang }
  );

  // Sync initial basemap switcher with active theme basemap
  ui.renderBasemapSwitcher(mapCtrl.currentBasemap);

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
        ui.showToast(t(currentLang, 'zonasiLoadError'));
      });
  } catch (err) {
    console.error(err);
    ui.showToast(t(currentLang, 'dataLoadError'));
  }
}

init();
