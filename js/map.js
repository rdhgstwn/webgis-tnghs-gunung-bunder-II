import {
  BASEMAPS,
  INITIAL_BOUNDS,
  LAYER_META,
  LAYER_THEMES,
  MAP_OPTIONS,
  ZONASI_COLORS
} from './config.js';
import { escapeHTML, fetchGeoJSON, formatNumberID, multiLineLengthMeters } from './data.js';
import { t, translateZone } from './i18n.js';

export class WebGISMap {
  constructor(containerId, callbacks = {}, initialOptions = {}) {
    this.callbacks = callbacks;
    this.theme = initialOptions.theme === 'dark' ? 'dark' : 'light';
    this.lang = initialOptions.lang === 'en' ? 'en' : 'id';
    this.layers = {};
    this.jalanParts = null;
    this.activeLayerKeys = new Set();
    this.zonasiOpacity = 0.18;
    this.selectedMarker = null;
    this.selectedItemId = null;
    this.locateMarker = null;
    this.locateCircle = null;
    this.currentBasemap = this.theme === 'dark' ? 'dark' : 'light';
    this.isPanelOpen = true;

    this.map = L.map(containerId, MAP_OPTIONS);

    // Custom panes for predictable cartographic stacking order
    this.map.createPane('zonasiPane');
    this.map.getPane('zonasiPane').style.zIndex = 350;

    this.map.createPane('contextPane');
    this.map.getPane('contextPane').style.zIndex = 380;

    this.map.createPane('linePane');
    this.map.getPane('linePane').style.zIndex = 420;

    // Metric scale bar
    L.control.scale({ position: 'bottomleft', imperial: false, maxWidth: 112 }).addTo(this.map);

    // Basemap tile layers (supports base + reference label overlay)
    this.basemapLayers = {};
    Object.values(BASEMAPS).forEach((bm) => {
      const opts = {
        maxZoom: bm.maxZoom,
        maxNativeZoom: bm.maxNativeZoom || bm.maxZoom,
        attribution: bm.attribution
      };
      if (bm.subdomains) opts.subdomains = bm.subdomains;
      const baseTile = L.tileLayer(bm.url, opts);
      if (bm.referenceUrl) {
        const refTile = L.tileLayer(bm.referenceUrl, {
          maxZoom: bm.maxZoom,
          maxNativeZoom: bm.maxNativeZoom || bm.maxZoom,
          opacity: 0.85
        });
        this.basemapLayers[bm.id] = L.layerGroup([baseTile, refTile]);
      } else {
        this.basemapLayers[bm.id] = baseTile;
      }
    });
    this.basemapLayers[this.currentBasemap].addTo(this.map);

    // Live cursor coordinate readout
    this.map.on('mousemove', (e) => {
      if (this.callbacks.onCursorMove) {
        this.callbacks.onCursorMove(e.latlng.lat, e.latlng.lng);
      }
    });

    this.resetView(false);
  }

  getPalette() {
    return LAYER_THEMES[this.theme] || LAYER_THEMES.light;
  }

  setLang(lang) {
    this.lang = lang;
  }

  setTheme(theme) {
    this.theme = theme === 'dark' ? 'dark' : 'light';
    const pal = this.getPalette();

    if (this.layers.batas) {
      this.layers.batas.setStyle({ color: pal.batas });
    }
    if (this.layers.pemukiman) {
      this.layers.pemukiman.setStyle({
        color: pal.pemukimanLine,
        fillColor: pal.pemukimanFill,
        fillOpacity: this.theme === 'dark' ? 0.18 : 0.16
      });
    }
    if (this.layers.sungai) {
      this.layers.sungai.setStyle({
        color: pal.sungai,
        opacity: this.theme === 'dark' ? 0.72 : 0.8
      });
    }
    if (this.jalanParts) {
      this.jalanParts.outer.setStyle({
        color: pal.jalanOutline,
        opacity: this.theme === 'dark' ? 0.65 : 0.6
      });
      this.jalanParts.inner.setStyle({
        color: pal.jalan
      });
    }
    if (this.layers.track) {
      this.layers.track.setStyle({
        color: pal.track
      });
    }
    if (this.layers.kontur) {
      this.layers.kontur.setStyle({
        color: pal.kontur,
        opacity: this.theme === 'dark' ? 0.38 : 0.45
      });
    }
    if (this.locateCircle) {
      this.locateCircle.setStyle({ color: pal.locate, fillColor: pal.locate });
    }
    if (this.locateMarker) {
      this.locateMarker.setStyle({
        color: this.theme === 'dark' ? '#0a0a0b' : '#faf9f7',
        fillColor: pal.locate
      });
    }
  }

  getFitPadding() {
    const isDesktop = window.innerWidth > 860;
    const leftPad = isDesktop && this.isPanelOpen ? 404 : 24;
    return {
      paddingTopLeft: [leftPad, 64],
      paddingBottomRight: [56, 48]
    };
  }

  setPanelOpenState(open) {
    this.isPanelOpen = open;
  }

  resetView(animate = true) {
    const pad = this.getFitPadding();
    this.map.fitBounds(INITIAL_BOUNDS, {
      ...pad,
      animate,
      duration: animate ? 0.65 : 0
    });
  }

  setBasemap(id) {
    if (!this.basemapLayers[id] || id === this.currentBasemap) return;
    this.map.removeLayer(this.basemapLayers[this.currentBasemap]);
    this.basemapLayers[id].addTo(this.map);
    this.currentBasemap = id;
  }

  zoomIn() {
    this.map.zoomIn();
  }

  zoomOut() {
    this.map.zoomOut();
  }

  invalidateSize() {
    this.map.invalidateSize({ animate: false });
  }

  createClusterGroup(categoryClass) {
    return L.markerClusterGroup({
      maxClusterRadius: 40,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true,
      disableClusteringAtZoom: 16,
      iconCreateFunction: (cluster) => {
        const count = cluster.getChildCount();
        const sizeClass = count >= 15 ? 'is-lg' : count >= 6 ? 'is-md' : 'is-sm';
        const sizePx = count >= 15 ? 40 : 34;
        return L.divIcon({
          html: `<div class="cluster-badge ${categoryClass} ${sizeClass}"><span>${count}</span></div>`,
          className: 'cluster-icon-wrap',
          iconSize: [sizePx, sizePx]
        });
      }
    });
  }

  buildPointIcon(type, props) {
    if (type === 'titik') {
      const trailCode = props.jalur === 'Jalur Curug Seribu' ? 'is-seribu' : 'is-kawah';
      return L.divIcon({
        className: 'marker-wrap',
        html: `<button type="button" class="trail-pin ${trailCode}" aria-label="${escapeHTML(props.nama)}">${props.urutan}</button>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });
    }

    const typeClass = type === 'wisata' ? 'is-wisata' : 'is-penginapan';
    const bgStyle = props.gambar ? ` style="background-image:url('${encodeURI(props.gambar)}')"` : '';
    return L.divIcon({
      className: 'marker-wrap',
      html: `<button type="button" class="photo-pin ${typeClass}" aria-label="${escapeHTML(props.nama)}"><span class="photo-pin-img"${bgStyle}></span><span class="photo-pin-dot" aria-hidden="true"></span></button>`,
      iconSize: [36, 36],
      iconAnchor: [18, 18]
    });
  }

  addPointCollection(layerKey, type, geojson) {
    const cluster = this.createClusterGroup(`cluster-${type}`);
    const items = [];

    geojson.features.forEach((ft) => {
      const p = ft.properties;
      const [lng, lat] = ft.geometry.coordinates;
      const marker = L.marker([lat, lng], {
        icon: this.buildPointIcon(type, p),
        title: p.nama,
        keyboard: true
      });

      const item = {
        id: p.id,
        type,
        layerKey,
        props: p,
        latlng: L.latLng(lat, lng),
        marker,
        cluster
      };

      marker.on('click', () => {
        this.selectItem(item, { fly: false });
      });

      cluster.addLayer(marker);
      items.push(item);
    });

    this.layers[layerKey] = cluster;
    if (LAYER_META[layerKey].defaultOn) {
      cluster.addTo(this.map);
      this.activeLayerKeys.add(layerKey);
    }

    return items;
  }

  addStaticContextLayers(datasets) {
    const pal = this.getPalette();

    // 1. Batas Resort (Crisp editorial dashed hairline)
    this.layers.batas = L.geoJSON(datasets.batas, {
      pane: 'contextPane',
      style: {
        color: pal.batas,
        weight: 1.6,
        opacity: 0.72,
        fillOpacity: 0,
        dashArray: '6, 6'
      },
      onEachFeature: (f, lyr) => {
        lyr.bindPopup(
          () => `<div class="ctx-pop">
            <h4>${escapeHTML(f.properties.nama)}</h4>
            <p>${escapeHTML(t(this.lang, 'ctxBatasDesc'))}</p>
          </div>`
        );
      }
    });

    // 2. Pemukiman (Subtle warm stone architectural wash)
    this.layers.pemukiman = L.geoJSON(datasets.pemukiman, {
      pane: 'contextPane',
      style: {
        color: pal.pemukimanLine,
        weight: 0.85,
        opacity: 0.55,
        fillColor: pal.pemukimanFill,
        fillOpacity: this.theme === 'dark' ? 0.18 : 0.16
      },
      onEachFeature: (f, lyr) => {
        lyr.bindPopup(
          () => `<div class="ctx-pop">
            <h4>${escapeHTML(f.properties.nama)}</h4>
            <p>${escapeHTML(f.properties.keterangan)}</p>
          </div>`
        );
      }
    });

    // 3. Sungai (Muted Nordic slate-blue)
    this.layers.sungai = L.geoJSON(datasets.sungai, {
      pane: 'linePane',
      style: {
        color: pal.sungai,
        weight: 1.8,
        opacity: this.theme === 'dark' ? 0.72 : 0.8
      },
      onEachFeature: (f, lyr) => {
        lyr.bindPopup(
          () => `<div class="ctx-pop">
            <h4>${escapeHTML(f.properties.nama)}</h4>
            <p>${escapeHTML(t(this.lang, 'ctxSungaiDesc'))}</p>
          </div>`
        );
      }
    });

    // 4. Jalan Utama (Architectural monochrome cased road)
    const jalanOuter = L.geoJSON(datasets.jalan, {
      pane: 'linePane',
      style: {
        color: pal.jalanOutline,
        weight: 4.2,
        opacity: this.theme === 'dark' ? 0.65 : 0.6
      },
      onEachFeature: (f, lyr) => {
        lyr.bindPopup(
          () => `<div class="ctx-pop">
            <h4>${escapeHTML(f.properties.nama)}</h4>
            <p>${escapeHTML(t(this.lang, 'ctxJalanDesc'))}</p>
          </div>`
        );
      }
    });
    const jalanInner = L.geoJSON(datasets.jalan, {
      pane: 'linePane',
      style: {
        color: pal.jalan,
        weight: 2,
        opacity: 0.96
      },
      interactive: false
    });
    this.jalanParts = { outer: jalanOuter, inner: jalanInner };
    this.layers.jalan = L.layerGroup([jalanOuter, jalanInner]);

    // 5. Track Jalur Trekking (Editorial burnt-clay dashed focal line)
    let trackMeters = 0;
    datasets.track.features.forEach((f) => {
      trackMeters += multiLineLengthMeters(f.geometry.coordinates);
    });
    this.layers.track = L.geoJSON(datasets.track, {
      pane: 'linePane',
      style: {
        color: pal.track,
        weight: 2.8,
        opacity: 0.92,
        dashArray: '4, 6',
        lineCap: 'round'
      },
      onEachFeature: (f, lyr) => {
        const segKm = (multiLineLengthMeters(f.geometry.coordinates) / 1000)
          .toFixed(2)
          .replace('.', ',');
        lyr.bindPopup(
          () => `<div class="ctx-pop">
            <h4>${escapeHTML(t(this.lang, 'ctxTrackTitle'))}</h4>
            <p class="ctx-meta">${escapeHTML(t(this.lang, 'ctxTrackLen'))} <strong>${segKm} km</strong></p>
            <p>${escapeHTML(t(this.lang, 'ctxTrackDesc'))}</p>
          </div>`
        );
        lyr.on('mouseover', () => lyr.setStyle({ weight: 4.2, dashArray: '5, 5' }));
        lyr.on('mouseout', () => lyr.setStyle({ weight: 2.8, dashArray: '4, 6' }));
      }
    });

    // Add default-enabled layers
    ['batas', 'pemukiman', 'sungai', 'jalan', 'track'].forEach((key) => {
      if (LAYER_META[key].defaultOn) {
        this.layers[key].addTo(this.map);
        this.activeLayerKeys.add(key);
      }
    });

    return { trackMeters };
  }

  async ensureZonasiLayer() {
    if (this.layers.zonasi) return this.zonasiData;
    const data = await fetchGeoJSON(LAYER_META.zonasi.file);
    this.zonasiData = data;
    this.layers.zonasi = L.geoJSON(data, {
      pane: 'zonasiPane',
      style: (f) => {
        const color = ZONASI_COLORS[f.properties.zona] || '#78716c';
        return {
          color,
          weight: 0.9,
          opacity: this.zonasiOpacity === 0 ? 0 : Math.min(this.zonasiOpacity + 0.25, 0.72),
          fillColor: color,
          fillOpacity: this.zonasiOpacity
        };
      },
      onEachFeature: (f, lyr) => {
        const p = f.properties;
        const ha = p.luas_ha ? formatNumberID(p.luas_ha, 1) : '-';
        const color = ZONASI_COLORS[p.zona] || '#78716c';
        lyr.bindPopup(
          () => `<div class="ctx-pop">
            <h4>${escapeHTML(t(this.lang, 'ctxZonePrefix'))} ${escapeHTML(translateZone(this.lang, p.zona))}</h4>
            <p class="ctx-meta"><span class="ctx-dot" style="background:${color}"></span>${ha} ha</p>
            <dl class="ctx-dl">
              <div><dt>${escapeHTML(t(this.lang, 'ctxZoneArea'))}</dt><dd>${escapeHTML(p.kawasan)}</dd></div>
              <div><dt>${escapeHTML(t(this.lang, 'ctxZoneProv'))}</dt><dd>${escapeHTML(p.provinsi)}</dd></div>
              <div><dt>${escapeHTML(t(this.lang, 'ctxZoneMgr'))}</dt><dd>${escapeHTML(p.pengelola)}</dd></div>
              <div><dt>${escapeHTML(t(this.lang, 'ctxZoneDecree'))}</dt><dd>${escapeHTML(p.sk_penetapan)}</dd></div>
            </dl>
          </div>`
        );
      }
    });
    return data;
  }

  async ensureKonturLayer() {
    if (this.layers.kontur) return;
    const data = await fetchGeoJSON(LAYER_META.kontur.file);
    const pal = this.getPalette();
    this.layers.kontur = L.geoJSON(data, {
      pane: 'contextPane',
      style: {
        color: pal.kontur,
        weight: 0.65,
        opacity: this.theme === 'dark' ? 0.38 : 0.45
      },
      onEachFeature: (f, lyr) => {
        lyr.bindPopup(
          () => `<div class="ctx-pop">
            <h4>${escapeHTML(t(this.lang, 'ctxContourTitle'))}</h4>
            <p class="ctx-meta">${escapeHTML(t(this.lang, 'ctxContourElev'))} <strong>${escapeHTML(f.properties.elevasi)} ${escapeHTML(t(this.lang, 'masl'))}</strong></p>
          </div>`
        );
      }
    });
  }

  setZonasiOpacity(opacity) {
    this.zonasiOpacity = opacity;
    if (this.layers.zonasi) {
      this.layers.zonasi.setStyle((f) => {
        const color = ZONASI_COLORS[f.properties.zona] || '#78716c';
        return {
          color,
          weight: 0.9,
          opacity: opacity === 0 ? 0 : Math.min(opacity + 0.25, 0.72),
          fillColor: color,
          fillOpacity: opacity
        };
      });
    }
  }

  async setLayerVisible(key, visible) {
    if (key === 'zonasi' && visible && !this.layers.zonasi) {
      await this.ensureZonasiLayer();
    }
    if (key === 'kontur' && visible && !this.layers.kontur) {
      await this.ensureKonturLayer();
    }

    const layer = this.layers[key];
    if (!layer) return;

    if (visible) {
      if (!this.map.hasLayer(layer)) layer.addTo(this.map);
      this.activeLayerKeys.add(key);
    } else {
      if (this.map.hasLayer(layer)) this.map.removeLayer(layer);
      this.activeLayerKeys.delete(key);
    }

    if (this.callbacks.onLayersChanged) {
      this.callbacks.onLayersChanged(this.activeLayerKeys);
    }
  }

  isLayerActive(key) {
    return this.activeLayerKeys.has(key);
  }

  clearSelection() {
    if (this.selectedMarker) {
      const el = this.selectedMarker.getElement();
      if (el) el.classList.remove('is-selected');
    }
    this.selectedMarker = null;
    this.selectedItemId = null;
  }

  selectItem(item, { fly = true } = {}) {
    if (!this.isLayerActive(item.layerKey)) {
      this.setLayerVisible(item.layerKey, true);
      if (this.callbacks.onLayerForcedOn) {
        this.callbacks.onLayerForcedOn(item.layerKey);
      }
    }

    this.clearSelection();
    this.selectedMarker = item.marker;
    this.selectedItemId = item.id;

    const applyHighlight = () => {
      const el = item.marker.getElement();
      if (el) el.classList.add('is-selected');
    };

    if (fly) {
      const targetZoom = Math.max(this.map.getZoom(), 16);
      const isDesktop = window.innerWidth > 860;

      const revealAndPan = () => {
        const px = this.map.project(item.latlng, targetZoom);
        if (isDesktop) {
          // Unified single panel on desktop leaves far more horizontal breathing room
          const offsetX = -190;
          px.x += offsetX;
        } else {
          px.y += Math.round(window.innerHeight * 0.28);
        }
        const offsetLatLng = this.map.unproject(px, targetZoom);
        this.map.flyTo(offsetLatLng, targetZoom, { duration: 0.65 });
        setTimeout(() => {
          item.cluster.zoomToShowLayer(item.marker, applyHighlight);
        }, 700);
      };

      revealAndPan();
    } else {
      applyHighlight();
    }

    if (this.callbacks.onSelectItem) {
      this.callbacks.onSelectItem(item);
    }
  }

  locateUser({ onStart, onSuccess, onError }) {
    if (!navigator.geolocation) {
      onError(t(this.lang, 'locateUnsupported'));
      return;
    }
    onStart();
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const ll = [pos.coords.latitude, pos.coords.longitude];
        const acc = Math.min(pos.coords.accuracy || 30, 500);
        const pal = this.getPalette();
        if (this.locateMarker) this.map.removeLayer(this.locateMarker);
        if (this.locateCircle) this.map.removeLayer(this.locateCircle);

        this.locateCircle = L.circle(ll, {
          radius: acc,
          color: pal.locate,
          weight: 1,
          fillColor: pal.locate,
          fillOpacity: 0.12,
          interactive: false
        }).addTo(this.map);

        this.locateMarker = L.circleMarker(ll, {
          radius: 7,
          color: this.theme === 'dark' ? '#0a0a0b' : '#faf9f7',
          weight: 3,
          fillColor: pal.locate,
          fillOpacity: 1
        })
          .bindPopup(
            () => `<div class="ctx-pop"><h4>${escapeHTML(t(this.lang, 'locatePopupTitle'))}</h4><p>${escapeHTML(t(this.lang, 'locatePopupDesc'))}</p></div>`
          )
          .addTo(this.map);

        this.map.flyTo(ll, 16, { duration: 0.7 });
        onSuccess();
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          onError(t(this.lang, 'locateDenied'));
        } else {
          onError(t(this.lang, 'locateFailed'));
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }
}
