import { BASEMAPS, LAYER_GROUPS, LAYER_META, ZONASI_COLORS, ZONASI_ORDER } from './config.js';
import { escapeHTML, formatNumberID, googleMapsUrl } from './data.js';
import { icon } from './icons.js';

export class WebGISUI {
  constructor(handlers) {
    this.handlers = handlers;
    this.activeTab = 'explore';
    this.activeCategory = 'wisata';
    this.activeSubfilter = 'all';
    this.searchQuery = '';
    this.selectedItemId = null;
    this.isCollapsedDesktop = false;
    this.isMobileDrawerOpen = false;
    this.isLegendOpen = window.innerWidth > 1024;
    this.itemsByType = { wisata: [], penginapan: [], titik: [] };
    this.allItems = [];
    this.toastTimer = null;

    this.els = {
      app: document.getElementById('app'),
      explorer: document.getElementById('explorer'),
      explorerScrim: document.getElementById('explorer-scrim'),
      btnCollapse: document.getElementById('btn-collapse-panel'),
      btnOpenFloating: document.getElementById('btn-open-panel'),
      btnMobileDrawer: document.getElementById('btn-mobile-drawer'),
      btnMobileClose: document.getElementById('btn-mobile-close'),
      searchInput: document.getElementById('search-input'),
      searchClear: document.getElementById('search-clear'),
      searchHint: document.getElementById('search-hint'),
      tabs: document.querySelectorAll('.nav-tab'),
      panes: document.querySelectorAll('.tab-pane'),
      catPills: document.getElementById('category-pills'),
      subFilters: document.getElementById('sub-filters'),
      poiList: document.getElementById('poi-list'),
      poiCountLabel: document.getElementById('poi-count-label'),
      layerGroups: document.getElementById('layer-groups'),
      infoStats: document.getElementById('info-stats'),
      infoZonasi: document.getElementById('info-zonasi'),
      detailSheet: document.getElementById('detail-sheet'),
      detailContent: document.getElementById('detail-content'),
      basemapSwitch: document.getElementById('basemap-switch'),
      legendWrap: document.getElementById('map-legend'),
      legendToggle: document.getElementById('btn-legend-toggle'),
      legendBody: document.getElementById('legend-body'),
      cursorCoords: document.getElementById('cursor-coords'),
      btnZoomIn: document.getElementById('btn-zoom-in'),
      btnZoomOut: document.getElementById('btn-zoom-out'),
      btnResetView: document.getElementById('btn-reset-view'),
      btnLocate: document.getElementById('btn-locate'),
      btnFullscreen: document.getElementById('btn-fullscreen'),
      toast: document.getElementById('toast')
    };

    this.mountStaticIcons();
    this.bindEvents();
    this.renderBasemapSwitcher('topo');
    this.syncLegendVisibility();
  }

  mountStaticIcons() {
    document.querySelectorAll('[data-icon]').forEach((el) => {
      const name = el.dataset.icon;
      const size = Number(el.dataset.size || 16);
      el.innerHTML = icon(name, size);
    });
  }

  bindEvents() {
    // Tabs
    this.els.tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        this.switchTab(tab.dataset.tab);
      });
    });

    // Desktop collapse / expand
    this.els.btnCollapse.addEventListener('click', () => this.setDesktopCollapsed(true));
    this.els.btnOpenFloating.addEventListener('click', () => this.setDesktopCollapsed(false));

    // Mobile drawer
    this.els.btnMobileDrawer.addEventListener('click', () => this.setMobileDrawerOpen(true));
    this.els.btnMobileClose.addEventListener('click', () => this.setMobileDrawerOpen(false));
    this.els.explorerScrim.addEventListener('click', () => this.setMobileDrawerOpen(false));

    // Search
    this.els.searchInput.addEventListener('input', () => {
      this.searchQuery = this.els.searchInput.value.trim();
      this.els.searchClear.hidden = !this.searchQuery;
      this.els.searchHint.hidden = Boolean(this.searchQuery);
      if (this.activeTab !== 'explore' && this.searchQuery) {
        this.switchTab('explore');
      }
      this.renderExploreList();
    });

    this.els.searchClear.addEventListener('click', () => {
      this.els.searchInput.value = '';
      this.searchQuery = '';
      this.els.searchClear.hidden = true;
      this.els.searchHint.hidden = false;
      this.els.searchInput.focus();
      this.renderExploreList();
    });

    // Keyboard shortcuts: '/' focuses search, Escape closes detail sheet or mobile drawer
    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        if (window.innerWidth <= 860) {
          this.setMobileDrawerOpen(true);
        } else if (this.isCollapsedDesktop) {
          this.setDesktopCollapsed(false);
        }
        this.switchTab('explore');
        setTimeout(() => this.els.searchInput.focus(), 60);
      } else if (e.key === 'Escape') {
        if (this.els.detailSheet.classList.contains('is-open')) {
          this.closeDetail();
        } else if (this.isMobileDrawerOpen) {
          this.setMobileDrawerOpen(false);
        }
      }
    });

    // Legend toggle
    this.els.legendToggle.addEventListener('click', () => {
      this.isLegendOpen = !this.isLegendOpen;
      this.syncLegendVisibility();
    });

    // Map controls
    this.els.btnZoomIn.addEventListener('click', () => this.handlers.onZoomIn());
    this.els.btnZoomOut.addEventListener('click', () => this.handlers.onZoomOut());
    this.els.btnResetView.addEventListener('click', () => this.handlers.onResetView());
    this.els.btnLocate.addEventListener('click', () => this.handlers.onLocate(this.els.btnLocate));
    this.els.btnFullscreen.addEventListener('click', () => this.toggleFullscreen());

    document.addEventListener('fullscreenchange', () => {
      const isFs = Boolean(document.fullscreenElement);
      this.els.btnFullscreen.innerHTML = icon(isFs ? 'minimize' : 'maximize', 17);
      this.els.btnFullscreen.setAttribute('aria-label', isFs ? 'Keluar layar penuh' : 'Layar penuh');
      this.els.btnFullscreen.title = isFs ? 'Keluar layar penuh' : 'Layar penuh';
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 860 && this.isMobileDrawerOpen) {
        this.setMobileDrawerOpen(false);
      }
    });
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      this.els.app.requestFullscreen?.().catch(() => {
        this.showToast('Browser tidak mengizinkan mode layar penuh.');
      });
    } else {
      document.exitFullscreen?.();
    }
  }

  switchTab(tabName) {
    this.activeTab = tabName;
    this.els.tabs.forEach((t) => {
      const active = t.dataset.tab === tabName;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    this.els.panes.forEach((p) => {
      p.classList.toggle('is-active', p.id === `pane-${tabName}`);
    });
  }

  setDesktopCollapsed(collapsed) {
    this.isCollapsedDesktop = collapsed;
    this.els.app.classList.toggle('is-panel-collapsed', collapsed);
    this.els.btnOpenFloating.hidden = !collapsed;
    this.handlers.onPanelStateChange(!collapsed);
  }

  setMobileDrawerOpen(open) {
    this.isMobileDrawerOpen = open;
    this.els.explorer.classList.toggle('is-mobile-open', open);
    this.els.explorerScrim.classList.toggle('is-visible', open);
    if (open) {
      this.closeDetail(false);
    }
  }

  setItems(itemsByType) {
    this.itemsByType = itemsByType;
    this.allItems = [
      ...itemsByType.wisata,
      ...itemsByType.penginapan,
      ...itemsByType.titik
    ];
    this.renderCategoryPills();
    this.renderSubfilters();
    this.renderExploreList();
  }

  renderCategoryPills() {
    const categories = [
      { key: 'wisata', label: 'Wisata', count: this.itemsByType.wisata.length },
      { key: 'penginapan', label: 'Penginapan', count: this.itemsByType.penginapan.length },
      { key: 'titik', label: 'Titik Jalur', count: this.itemsByType.titik.length }
    ];

    this.els.catPills.innerHTML = categories
      .map((c) => {
        const active = this.activeCategory === c.key ? ' is-active' : '';
        return `<button type="button" class="cat-pill${active}" data-cat="${c.key}">
          <span>${c.label}</span>
          <span class="cat-count">${c.count}</span>
        </button>`;
      })
      .join('');

    this.els.catPills.querySelectorAll('.cat-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeCategory = btn.dataset.cat;
        this.activeSubfilter = 'all';
        this.renderCategoryPills();
        this.renderSubfilters();
        this.renderExploreList();
      });
    });
  }

  renderSubfilters() {
    let options = [];
    if (this.activeCategory === 'wisata') {
      options = [
        { key: 'all', label: 'Semua' },
        { key: 'Air Terjun', label: 'Air Terjun' },
        { key: 'Campground', label: 'Campground' },
        { key: 'Telaga & Lembah', label: 'Telaga & Lembah' },
        { key: 'other', label: 'Kawah & Lainnya' }
      ];
    } else if (this.activeCategory === 'penginapan') {
      options = [
        { key: 'all', label: 'Semua Desa' },
        { key: 'Gunung Sari', label: 'Gunung Sari' },
        { key: 'Gunung Picung', label: 'Gunung Picung' }
      ];
    } else if (this.activeCategory === 'titik') {
      options = [
        { key: 'all', label: 'Semua Jalur' },
        { key: 'Jalur Kawah Ratu', label: 'Jalur Kawah Ratu' },
        { key: 'Jalur Curug Seribu', label: 'Jalur Curug Seribu' }
      ];
    }

    this.els.subFilters.innerHTML = options
      .map((opt) => {
        const active = this.activeSubfilter === opt.key ? ' is-active' : '';
        return `<button type="button" class="sub-chip${active}" data-sub="${escapeHTML(opt.key)}">${escapeHTML(opt.label)}</button>`;
      })
      .join('');

    this.els.subFilters.querySelectorAll('.sub-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeSubfilter = btn.dataset.sub;
        this.renderSubfilters();
        this.renderExploreList();
      });
    });
  }

  getFilteredItems() {
    const q = this.searchQuery.toLowerCase();

    // When user types a global query, search across ALL categories so nothing gets missed
    if (q) {
      return this.allItems.filter((item) => {
        const p = item.props;
        const haystack = [
          p.nama,
          p.kategori,
          p.desa,
          p.jalur,
          p.fasilitas,
          p.keterangan
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      });
    }

    const source = this.itemsByType[this.activeCategory] || [];
    if (this.activeSubfilter === 'all') return source;

    return source.filter((item) => {
      const p = item.props;
      if (this.activeCategory === 'wisata') {
        if (this.activeSubfilter === 'other') {
          return !['Air Terjun', 'Campground', 'Telaga & Lembah'].includes(p.kategori);
        }
        return p.kategori === this.activeSubfilter;
      }
      if (this.activeCategory === 'penginapan') {
        return p.desa === this.activeSubfilter;
      }
      if (this.activeCategory === 'titik') {
        return p.jalur === this.activeSubfilter;
      }
      return true;
    });
  }

  renderExploreList() {
    const items = this.getFilteredItems();
    const isSearching = Boolean(this.searchQuery);

    // Hide category & subfilter bars while global search is active
    this.els.catPills.hidden = isSearching;
    this.els.subFilters.hidden = isSearching;

    if (isSearching) {
      this.els.poiCountLabel.textContent = `${items.length} hasil untuk "${this.searchQuery}"`;
    } else {
      const labelMap = {
        wisata: 'objek wisata',
        penginapan: 'penginapan & villa',
        titik: 'titik jalur trekking'
      };
      this.els.poiCountLabel.textContent = `Menampilkan ${items.length} ${labelMap[this.activeCategory]}`;
    }

    if (!items.length) {
      this.els.poiList.innerHTML = `
        <div class="empty-state">
          <div class="empty-ico">${icon('search', 22)}</div>
          <p class="empty-title">Lokasi tidak ditemukan</p>
          <p class="empty-desc">Coba kata kunci lain atau hapus filter aktif untuk melihat semua titik di Gunung Bunder II.</p>
          <button type="button" class="btn-secondary" id="btn-reset-filter">Reset pencarian</button>
        </div>`;
      document.getElementById('btn-reset-filter')?.addEventListener('click', () => {
        this.els.searchInput.value = '';
        this.searchQuery = '';
        this.activeSubfilter = 'all';
        this.els.searchClear.hidden = true;
        this.els.searchHint.hidden = false;
        this.renderSubfilters();
        this.renderExploreList();
      });
      return;
    }

    this.els.poiList.innerHTML = items
      .map((item) => {
        const p = item.props;
        const selectedClass = item.id === this.selectedItemId ? ' is-selected' : '';
        const typeTag =
          item.type === 'wisata'
            ? `<span class="badge is-wisata">${escapeHTML(p.kategori)}</span>`
            : item.type === 'penginapan'
            ? `<span class="badge is-penginapan">Desa ${escapeHTML(p.desa)}</span>`
            : `<span class="badge is-titik">${escapeHTML(p.jalur)} #${p.urutan}</span>`;

        const metricText =
          item.type === 'wisata'
            ? `HTM ${escapeHTML(p.htm_masuk)}`
            : item.type === 'penginapan'
            ? `${escapeHTML(p.harga_weekday)} / mlm`
            : `${escapeHTML(p.jarak_tempuh)} · ${escapeHTML(p.waktu_tempuh)}`;

        const secondaryLine =
          item.type === 'wisata'
            ? p.fasilitas
            : item.type === 'penginapan'
            ? `Weekend ${p.harga_weekend}`
            : p.keterangan;

        return `
          <button type="button" class="poi-row${selectedClass}" data-item-id="${escapeHTML(item.id)}">
            <img class="poi-thumb" src="${encodeURI(p.gambar)}" alt="" loading="lazy" decoding="async">
            <div class="poi-main">
              <div class="poi-top">
                <span class="poi-name">${escapeHTML(p.nama)}</span>
              </div>
              <div class="poi-meta-row">
                ${typeTag}
                <span class="poi-metric">${metricText}</span>
              </div>
              <p class="poi-sub">${escapeHTML(secondaryLine || '')}</p>
            </div>
            <span class="poi-chevron">${icon('chevronRight', 15)}</span>
          </button>`;
      })
      .join('');

    this.els.poiList.querySelectorAll('.poi-row').forEach((row) => {
      row.addEventListener('click', () => {
        const id = row.dataset.itemId;
        const found = this.allItems.find((it) => it.id === id);
        if (found) {
          this.handlers.onPickListItem(found);
          if (window.innerWidth <= 860) {
            this.setMobileDrawerOpen(false);
          }
        }
      });
    });
  }

  renderSwatch(meta) {
    switch (meta.swatchType) {
      case 'point':
        return `<span class="swatch is-point" style="--swatch:${meta.color}"></span>`;
      case 'line':
        return `<span class="swatch is-line" style="--swatch:${meta.color}"></span>`;
      case 'thin-line':
        return `<span class="swatch is-thin-line" style="--swatch:${meta.color}"></span>`;
      case 'dashed-line':
        return `<span class="swatch is-dashed-line" style="--swatch:${meta.color}"></span>`;
      case 'road':
        return `<span class="swatch is-road" style="--swatch:${meta.color};--swatch-outline:${meta.outline}"></span>`;
      case 'boundary':
        return `<span class="swatch is-boundary" style="--swatch:${meta.color}"></span>`;
      case 'polygon':
        return `<span class="swatch is-polygon" style="--swatch:${meta.color};--swatch-outline:${meta.outline}"></span>`;
      case 'gradient':
        return `<span class="swatch is-gradient"></span>`;
      default:
        return `<span class="swatch is-polygon" style="--swatch:${meta.color}"></span>`;
    }
  }

  renderLayerPanel(activeLayerKeys, zonasiOpacity) {
    const html = LAYER_GROUPS.map((group) => {
      const entries = Object.entries(LAYER_META).filter(([, m]) => m.group === group.key);
      const rows = entries
        .map(([key, meta]) => {
          const checked = activeLayerKeys.has(key) ? 'checked' : '';
          const lazyTag =
            key === 'kontur' ? '<span class="layer-status" id="status-kontur"></span>' : '';
          return `
            <label class="layer-row" for="toggle-${key}">
              ${this.renderSwatch(meta)}
              <span class="layer-label">${escapeHTML(meta.label)}${lazyTag}</span>
              <span class="switch">
                <input type="checkbox" id="toggle-${key}" data-layer-key="${key}" ${checked}>
                <span class="switch-track"></span>
              </span>
            </label>`;
        })
        .join('');

      let extra = '';
      if (group.key === 'zonasi') {
        const pct = Math.round(zonasiOpacity * 100);
        const swatches = ZONASI_ORDER.map(
          (z) =>
            `<div class="zonasi-mini-item"><span class="swatch is-polygon" style="--swatch:${ZONASI_COLORS[z]};--swatch-outline:${ZONASI_COLORS[z]}"></span><span>${escapeHTML(z)}</span></div>`
        ).join('');
        extra = `
          <div class="opacity-control">
            <div class="opacity-head">
              <label for="zonasi-opacity">Transparansi zonasi</label>
              <span class="mono-val" id="zonasi-opacity-val">${pct}%</span>
            </div>
            <input type="range" id="zonasi-opacity" min="0" max="85" step="5" value="${pct}" aria-label="Transparansi layer zonasi">
          </div>
          <div class="zonasi-mini-grid">${swatches}</div>`;
      }

      return `
        <section class="layer-section">
          <h3 class="layer-section-title">${icon(group.icon, 14)}<span>${escapeHTML(group.title)}</span></h3>
          <div class="layer-section-list">${rows}</div>
          ${extra}
        </section>`;
    }).join('');

    this.els.layerGroups.innerHTML = html;

    this.els.layerGroups.querySelectorAll('input[data-layer-key]').forEach((input) => {
      input.addEventListener('change', async () => {
        const key = input.dataset.layerKey;
        const statusEl = key === 'kontur' ? document.getElementById('status-kontur') : null;
        if (statusEl && input.checked) statusEl.textContent = 'Memuat...';
        input.disabled = true;
        try {
          await this.handlers.onToggleLayer(key, input.checked);
          if (statusEl) statusEl.textContent = '';
        } catch (err) {
          input.checked = !input.checked;
          if (statusEl) statusEl.textContent = '';
          this.showToast(err.message || 'Gagal memuat layer peta.');
        } finally {
          input.disabled = false;
        }
      });
    });

    const slider = document.getElementById('zonasi-opacity');
    const sliderVal = document.getElementById('zonasi-opacity-val');
    slider?.addEventListener('input', () => {
      const pct = Number(slider.value);
      sliderVal.textContent = `${pct}%`;
      this.handlers.onZonasiOpacityChange(pct / 100);
    });
  }

  syncLayerCheckbox(key, checked) {
    const input = document.getElementById(`toggle-${key}`);
    if (input) input.checked = checked;
  }

  renderBasemapSwitcher(activeId) {
    this.els.basemapSwitch.innerHTML = Object.values(BASEMAPS)
      .map((bm) => {
        const active = bm.id === activeId ? ' is-active' : '';
        return `<button type="button" class="bm-btn${active}" data-basemap="${bm.id}" aria-pressed="${bm.id === activeId}">${escapeHTML(bm.label)}</button>`;
      })
      .join('');

    this.els.basemapSwitch.querySelectorAll('.bm-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.basemap;
        this.handlers.onSelectBasemap(id);
        this.renderBasemapSwitcher(id);
      });
    });
  }

  renderLegend(activeLayerKeys) {
    const activeEntries = Object.entries(LAYER_META).filter(([k]) => activeLayerKeys.has(k));

    if (!activeEntries.length) {
      this.els.legendBody.innerHTML =
        '<p class="legend-empty">Tidak ada layer aktif. Nyalakan layer dari tab Layer.</p>';
      return;
    }

    let html = '<div class="legend-list">';
    activeEntries.forEach(([key, meta]) => {
      if (key === 'zonasi') {
        html += `<div class="legend-subhead">Zonasi TNGHS</div>`;
        ZONASI_ORDER.forEach((z) => {
          html += `<div class="legend-item">
            <span class="swatch is-polygon" style="--swatch:${ZONASI_COLORS[z]};--swatch-outline:${ZONASI_COLORS[z]}"></span>
            <span>${escapeHTML(z)}</span>
          </div>`;
        });
      } else {
        html += `<div class="legend-item">
          ${this.renderSwatch(meta)}
          <span>${escapeHTML(meta.label)}</span>
        </div>`;
      }
    });
    html += '</div>';
    this.els.legendBody.innerHTML = html;
  }

  syncLegendVisibility() {
    this.els.legendWrap.classList.toggle('is-open', this.isLegendOpen);
    this.els.legendToggle.setAttribute('aria-expanded', String(this.isLegendOpen));
  }

  renderInfoStats({ wisataCount, penginapanCount, titikCount, trackMeters, zonasiFeatures }) {
    const trackKm = (trackMeters / 1000).toFixed(1).replace('.', ',');
    const totalHa = zonasiFeatures
      ? zonasiFeatures.reduce((acc, f) => acc + (f.properties.luas_ha || 0), 0)
      : null;

    this.els.infoStats.innerHTML = `
      <div class="stat-cell"><span class="stat-num">${wisataCount}</span><span class="stat-lbl">Objek Wisata</span></div>
      <div class="stat-cell"><span class="stat-num">${penginapanCount}</span><span class="stat-lbl">Penginapan</span></div>
      <div class="stat-cell"><span class="stat-num">${titikCount}</span><span class="stat-lbl">Titik Jalur</span></div>
      <div class="stat-cell"><span class="stat-num">${trackKm} km</span><span class="stat-lbl">Jalur Terpetakan</span></div>
      <div class="stat-cell is-wide">
        <span class="stat-num">${totalHa ? `${formatNumberID(totalHa)} ha` : 'Memuat...'}</span>
        <span class="stat-lbl">Total Luas Zonasi TNGHS (SK 2016)</span>
      </div>`;

    if (zonasiFeatures) {
      this.els.infoZonasi.innerHTML = ZONASI_ORDER.map((z) => {
        const ft = zonasiFeatures.find((f) => f.properties.zona === z);
        const ha = ft ? formatNumberID(ft.properties.luas_ha) : '-';
        return `
          <div class="zonasi-stat-row">
            <span class="swatch is-polygon" style="--swatch:${ZONASI_COLORS[z]};--swatch-outline:${ZONASI_COLORS[z]}"></span>
            <span class="zonasi-stat-name">${escapeHTML(z)}</span>
            <span class="mono-val">${ha} ha</span>
          </div>`;
      }).join('');
    }
  }

  openDetail(item) {
    this.selectedItemId = item.id;
    this.renderExploreList();

    const p = item.props;
    const coordStr = `${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}`;
    const gmaps = googleMapsUrl(p.lat, p.lng);

    let typeBadge = '';
    let subtitle = '';
    let metricsHTML = '';
    let bodyHTML = '';
    let pricingDisclaimer = '';

    if (item.type === 'wisata') {
      typeBadge = `<span class="detail-badge is-wisata">${escapeHTML(p.kategori)}</span>`;
      subtitle = 'Objek Wisata · Blok Gunung Bunder II';
      metricsHTML = `
        <div class="detail-metrics cols-3">
          <div class="metric-box"><span class="metric-lbl">HTM Masuk</span><span class="metric-val">${escapeHTML(p.htm_masuk)}</span></div>
          <div class="metric-box"><span class="metric-lbl">Parkir Motor</span><span class="metric-val">${escapeHTML(p.htm_motor)}</span></div>
          <div class="metric-box"><span class="metric-lbl">Parkir Mobil</span><span class="metric-val">${escapeHTML(p.htm_mobil)}</span></div>
        </div>`;
      pricingDisclaimer =
        '<p class="detail-note">Tarif di atas mengacu pada pendataan Kerja Praktik 2023 dan bersifat estimasi awal.</p>';
      bodyHTML = `
        <p class="detail-desc">${escapeHTML(p.deskripsi)}</p>
        <div class="detail-kv">
          <div class="kv-row"><span class="kv-k">Fasilitas</span><span class="kv-v">${escapeHTML(p.fasilitas || '-')}</span></div>
          <div class="kv-row"><span class="kv-k">Koordinat</span><span class="kv-v mono-val">${coordStr}</span></div>
        </div>`;
    } else if (item.type === 'penginapan') {
      typeBadge = '<span class="detail-badge is-penginapan">Penginapan & Villa</span>';
      subtitle = `Desa ${escapeHTML(p.desa)} · Pamijahan, Bogor`;
      metricsHTML = `
        <div class="detail-metrics cols-2">
          <div class="metric-box"><span class="metric-lbl">Estimasi Weekday</span><span class="metric-val">${escapeHTML(p.harga_weekday)}</span></div>
          <div class="metric-box"><span class="metric-lbl">Estimasi Weekend</span><span class="metric-val">${escapeHTML(p.harga_weekend)}</span></div>
        </div>`;
      pricingDisclaimer =
        '<p class="detail-note">Tarif mengacu pada data KP 2023. Cek tarif dan kontak aktif terbaru langsung melalui Google Maps.</p>';
      bodyHTML = `
        <div class="detail-kv">
          <div class="kv-row"><span class="kv-k">Desa</span><span class="kv-v">${escapeHTML(p.desa)}</span></div>
          <div class="kv-row"><span class="kv-k">Alamat</span><span class="kv-v">${escapeHTML(p.alamat)}</span></div>
          <div class="kv-row"><span class="kv-k">Koordinat</span><span class="kv-v mono-val">${coordStr}</span></div>
        </div>`;
    } else {
      typeBadge = `<span class="detail-badge is-titik">${escapeHTML(p.jalur)} · Titik #${p.urutan}</span>`;
      subtitle = escapeHTML(p.keterangan);
      metricsHTML = `
        <div class="detail-metrics cols-2">
          <div class="metric-box"><span class="metric-lbl">Jarak Segmen</span><span class="metric-val">${escapeHTML(p.jarak_tempuh || '-')}</span></div>
          <div class="metric-box"><span class="metric-lbl">Waktu Tempuh</span><span class="metric-val">${escapeHTML(p.waktu_tempuh || '-')}</span></div>
        </div>`;
      bodyHTML = `
        <p class="detail-desc">${escapeHTML(p.deskripsi)}</p>
        <div class="detail-kv">
          <div class="kv-row"><span class="kv-k">Jalur</span><span class="kv-v">${escapeHTML(p.jalur)}</span></div>
          <div class="kv-row"><span class="kv-k">Koordinat</span><span class="kv-v mono-val">${coordStr}</span></div>
        </div>`;
    }

    this.els.detailContent.innerHTML = `
      <div class="detail-media">
        <img src="${encodeURI(p.gambar)}" alt="${escapeHTML(p.nama)}" loading="eager" decoding="async">
        <div class="detail-media-top">
          ${typeBadge}
          <button type="button" class="icon-circle-btn" id="btn-detail-close" aria-label="Tutup detail lokasi">
            ${icon('x', 16)}
          </button>
        </div>
      </div>
      <div class="detail-body">
        <h2 class="detail-title">${escapeHTML(p.nama)}</h2>
        <p class="detail-sub">${subtitle}</p>
        ${metricsHTML}
        ${pricingDisclaimer}
        ${bodyHTML}
        <div class="detail-actions">
          <a href="${gmaps}" target="_blank" rel="noopener noreferrer" class="btn-primary">
            ${icon('navigation', 15)}
            <span>Buka di Google Maps</span>
          </a>
          <div class="detail-secondary-actions">
            <button type="button" class="btn-secondary" id="btn-copy-coord">
              ${icon('copy', 14)}
              <span>Salin koordinat</span>
            </button>
            <button type="button" class="btn-secondary" id="btn-copy-link">
              ${icon('share', 14)}
              <span>Salin tautan</span>
            </button>
          </div>
        </div>
      </div>`;

    this.els.detailSheet.classList.add('is-open');
    this.els.detailSheet.setAttribute('aria-hidden', 'false');

    document.getElementById('btn-detail-close')?.addEventListener('click', () => this.closeDetail());

    document.getElementById('btn-copy-coord')?.addEventListener('click', () => {
      this.copyText(coordStr, 'Koordinat berhasil disalin.');
    });

    document.getElementById('btn-copy-link')?.addEventListener('click', () => {
      const url = `${window.location.origin}${window.location.pathname}#${item.id}`;
      this.copyText(url, 'Tautan lokasi berhasil disalin.');
    });
  }

  closeDetail(notify = true) {
    this.els.detailSheet.classList.remove('is-open');
    this.els.detailSheet.setAttribute('aria-hidden', 'true');
    if (this.selectedItemId) {
      this.selectedItemId = null;
      this.renderExploreList();
    }
    if (notify && this.handlers.onCloseDetail) {
      this.handlers.onCloseDetail();
    }
  }

  updateCursorCoords(lat, lng) {
    if (this.els.cursorCoords) {
      this.els.cursorCoords.textContent = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    }
  }

  async copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      this.showToast(successMsg);
    } catch {
      this.showToast('Gagal menyalin ke clipboard.');
    }
  }

  showToast(message) {
    const el = this.els.toast;
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      el.classList.remove('is-visible');
    }, 3000);
  }
}
