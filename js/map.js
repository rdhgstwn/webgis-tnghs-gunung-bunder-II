import {
  BASEMAPS,
  INITIAL_BOUNDS,
  LAYER_COLORS,
  LAYER_META,
  MAP_OPTIONS,
  ZONASI_COLORS
} from './config.js';
import { escapeHTML, fetchGeoJSON, formatNumberID, multiLineLengthMeters } from './data.js';

export class WebGISMap {
  constructor(containerId, callbacks = {}) {
    this.callbacks = callbacks;
    this.layers = {};
    this.activeLayerKeys = new Set();
    this.zonasiOpacity = 0.36;
    this.selectedMarker = null;
    this.selectedItemId = null;
    this.locateMarker = null;
    this.locateCircle = null;
    this.currentBasemap = 'topo';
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
    L.control.scale({ position: 'bottomleft', imperial: false, maxWidth: 120 }).addTo(this.map);

    // Basemap tile layers
    this.basemapLayers = {};
    Object.values(BASEMAPS).forEach((bm) => {
      this.basemapLayers[bm.id] = L.tileLayer(bm.url, {
        maxZoom: bm.maxZoom,
        attribution: bm.attribution
      });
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
      maxClusterRadius: 38,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true,
      disableClusteringAtZoom: 16,
      iconCreateFunction: (cluster) => {
        const count = cluster.getChildCount();
        const sizeClass = count >= 15 ? 'is-lg' : count >= 6 ? 'is-md' : 'is-sm';
        return L.divIcon({
          html: `<div class="cluster-badge ${categoryClass} ${sizeClass}"><span>${count}</span></div>`,
          className: 'cluster-icon-wrap',
          iconSize: [36, 36]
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
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      });
    }

    const typeClass = type === 'wisata' ? 'is-wisata' : 'is-penginapan';
    const bgStyle = props.gambar ? ` style="background-image:url('${encodeURI(props.gambar)}')"` : '';
    return L.divIcon({
      className: 'marker-wrap',
      html: `<button type="button" class="photo-pin ${typeClass}" aria-label="${escapeHTML(props.nama)}"><span class="photo-pin-img"${bgStyle}></span></button>`,
      iconSize: [36, 36],
      iconAnchor: [18, 36]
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
    // 1. Batas Resort
    this.layers.batas = L.geoJSON(datasets.batas, {
      pane: 'contextPane',
      style: {
        color: LAYER_COLORS.batas,
        weight: 2.2,
        opacity: 0.9,
        fillOpacity: 0,
        dashArray: '8, 6'
      },
      onEachFeature: (f, lyr) => {
        lyr.bindPopup(
          `<div class="ctx-pop">
            <h4>${escapeHTML(f.properties.nama)}</h4>
            <p>Batas administratif wilayah kerja resort TNGHS.</p>
          </div>`
        );
      }
    });

    // 2. Pemukiman
    this.layers.pemukiman = L.geoJSON(datasets.pemukiman, {
      pane: 'contextPane',
      style: {
        color: LAYER_COLORS.pemukimanLine,
        weight: 1,
        opacity: 0.85,
        fillColor: LAYER_COLORS.pemukimanFill,
        fillOpacity: 0.42
      },
      onEachFeature: (f, lyr) => {
        lyr.bindPopup(
          `<div class="ctx-pop">
            <h4>${escapeHTML(f.properties.nama)}</h4>
            <p>${escapeHTML(f.properties.keterangan)}</p>
          </div>`
        );
      }
    });

    // 3. Sungai
    this.layers.sungai = L.geoJSON(datasets.sungai, {
      pane: 'linePane',
      style: {
        color: LAYER_COLORS.sungai,
        weight: 2.2,
        opacity: 0.88
      },
      onEachFeature: (f, lyr) => {
        lyr.bindPopup(
          `<div class="ctx-pop">
            <h4>${escapeHTML(f.properties.nama)}</h4>
            <p>Aliran sungai di kawasan Blok Gunung Bunder II.</p>
          </div>`
        );
      }
    });

    // 4. Jalan Utama (cased road style)
    const jalanOuter = L.geoJSON(datasets.jalan, {
      pane: 'linePane',
      style: {
        color: LAYER_COLORS.jalanOutline,
        weight: 5,
        opacity: 0.88
      },
      onEachFeature: (f, lyr) => {
        lyr.bindPopup(
          `<div class="ctx-pop">
            <h4>${escapeHTML(f.properties.nama)}</h4>
            <p>Jalan akses utama menuju kawasan wisata Gunung Bunder II.</p>
          </div>`
        );
      }
    });
    const jalanInner = L.geoJSON(datasets.jalan, {
      pane: 'linePane',
      style: {
        color: LAYER_COLORS.jalan,
        weight: 2.4,
        opacity: 1
      },
      interactive: false
    });
    this.layers.jalan = L.layerGroup([jalanOuter, jalanInner]);

    // 5. Track Jalur Trekking
    let trackMeters = 0;
    datasets.track.features.forEach((f) => {
      trackMeters += multiLineLengthMeters(f.geometry.coordinates);
    });
    this.layers.track = L.geoJSON(datasets.track, {
      pane: 'linePane',
      style: {
        color: LAYER_COLORS.track,
        weight: 3.5,
        opacity: 0.94,
        dashArray: '2, 7',
        lineCap: 'round'
      },
      onEachFeature: (f, lyr) => {
        const segKm = (multiLineLengthMeters(f.geometry.coordinates) / 1000)
          .toFixed(2)
          .replace('.', ',');
        lyr.bindPopup(
          `<div class="ctx-pop">
            <h4>Jalur Trekking</h4>
            <p class="ctx-meta">Panjang segmen: <strong>${segKm} km</strong></p>
            <p>Lintasan penjelajahan menuju objek wisata Blok Gunung Bunder II.</p>
          </div>`
        );
        lyr.on('mouseover', () => lyr.setStyle({ weight: 5, dashArray: '3, 5' }));
        lyr.on('mouseout', () => lyr.setStyle({ weight: 3.5, dashArray: '2, 7' }));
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
        const color = ZONASI_COLORS[f.properties.zona] || '#888888';
        return {
          color,
          weight: 1,
          opacity: Math.min(this.zonasiOpacity + 0.35, 0.9),
          fillColor: color,
          fillOpacity: this.zonasiOpacity
        };
      },
      onEachFeature: (f, lyr) => {
        const p = f.properties;
        const ha = p.luas_ha ? formatNumberID(p.luas_ha, 1) : '-';
        const color = ZONASI_COLORS[p.zona] || '#666666';
        lyr.bindPopup(
          `<div class="ctx-pop">
            <h4>Zona ${escapeHTML(p.zona)}</h4>
            <p class="ctx-meta"><span class="ctx-dot" style="background:${color}"></span>${ha} ha</p>
            <dl class="ctx-dl">
              <div><dt>Kawasan</dt><dd>${escapeHTML(p.kawasan)}</dd></div>
              <div><dt>Provinsi</dt><dd>${escapeHTML(p.provinsi)}</dd></div>
              <div><dt>Pengelola</dt><dd>${escapeHTML(p.pengelola)}</dd></div>
              <div><dt>SK Penetapan</dt><dd>${escapeHTML(p.sk_penetapan)}</dd></div>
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
    this.layers.kontur = L.geoJSON(data, {
      pane: 'contextPane',
      style: {
        color: LAYER_COLORS.kontur,
        weight: 0.75,
        opacity: 0.62
      },
      onEachFeature: (f, lyr) => {
        lyr.bindPopup(
          `<div class="ctx-pop">
            <h4>Garis Kontur</h4>
            <p class="ctx-meta">Elevasi: <strong>${escapeHTML(f.properties.elevasi)} mdpl</strong></p>
          </div>`
        );
      }
    });
  }

  setZonasiOpacity(opacity) {
    this.zonasiOpacity = opacity;
    if (this.layers.zonasi) {
      this.layers.zonasi.setStyle((f) => {
        const color = ZONASI_COLORS[f.properties.zona] || '#888888';
        return {
          color,
          weight: 1,
          opacity: opacity === 0 ? 0 : Math.min(opacity + 0.35, 0.9),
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
    // Ensure layer is visible if user selected from search or list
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

      // Compute slight offset so the pin sits neatly visible right of the panels on desktop
      // or above the bottom sheet on mobile
      const revealAndPan = () => {
        const px = this.map.project(item.latlng, targetZoom);
        if (isDesktop) {
          const offsetX = this.isPanelOpen ? -240 : -160;
          px.x += offsetX;
        } else {
          px.y += Math.round(window.innerHeight * 0.27);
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
      onError('Perangkat ini tidak mendukung fitur geolokasi.');
      return;
    }
    onStart();
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const ll = [pos.coords.latitude, pos.coords.longitude];
        const acc = Math.min(pos.coords.accuracy || 30, 500);
        if (this.locateMarker) this.map.removeLayer(this.locateMarker);
        if (this.locateCircle) this.map.removeLayer(this.locateCircle);

        this.locateCircle = L.circle(ll, {
          radius: acc,
          color: '#1F5C7D',
          weight: 1,
          fillColor: '#1F5C7D',
          fillOpacity: 0.14,
          interactive: false
        }).addTo(this.map);

        this.locateMarker = L.circleMarker(ll, {
          radius: 7,
          color: '#ffffff',
          weight: 3,
          fillColor: '#1F5C7D',
          fillOpacity: 1
        })
          .bindPopup('<div class="ctx-pop"><h4>Lokasi Anda</h4><p>Posisi berdasarkan GPS/jaringan perangkat.</p></div>')
          .addTo(this.map);

        this.map.flyTo(ll, 16, { duration: 0.7 });
        onSuccess();
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          onError('Izin akses lokasi ditolak browser. Aktifkan izin lokasi di pengaturan situs.');
        } else {
          onError('Lokasi tidak dapat ditemukan. Periksa sinyal GPS atau koneksi perangkat.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }
}
