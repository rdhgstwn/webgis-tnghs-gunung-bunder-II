import { BASEMAPS, LAYER_GROUPS, LAYER_META, ZONASI_COLORS, ZONASI_ORDER } from './config.js';
import { escapeHTML, formatNumberID, googleMapsUrl } from './data.js';
import { t, translateCategory, translateZone } from './i18n.js';
import { icon } from './icons.js';

export class WebGISUI {
  constructor(handlers, initialOptions = {}) {
    this.handlers = handlers;
    this.theme = initialOptions.theme === 'dark' ? 'dark' : 'light';
    this.lang = initialOptions.lang === 'en' ? 'en' : 'id';
    this.activeTab = 'explore';
    this.activeCategory = 'wisata';
    this.activeSubfilter = 'all';
    this.searchQuery = '';
    this.selectedItem = null;
    this.selectedItemId = null;
    this.isCollapsedDesktop = false;
    this.isMobileDrawerOpen = false;
    this.isBasemapMenuOpen = false;
    this.isLegendOpen = window.innerWidth > 1080;
    this.itemsByType = { wisata: [], penginapan: [], titik: [] };
    this.allItems = [];
    this.toastTimer = null;
    this.lastFocusedEl = null;

    this.els = {
      app: document.getElementById('app'),
      explorer: document.getElementById('explorer'),
      explorerMain: document.getElementById('explorer-main'),
      explorerDetail: document.getElementById('explorer-detail'),
      explorerDetailContent: document.getElementById('explorer-detail-content'),
      explorerScrim: document.getElementById('explorer-scrim'),
      collapsedBar: document.getElementById('collapsed-bar'),
      btnCollapse: document.getElementById('btn-collapse-panel'),
      btnOpenFloating: document.getElementById('btn-open-panel'),
      btnMobileDrawer: document.getElementById('btn-mobile-drawer'),
      btnMobileClose: document.getElementById('btn-mobile-close'),
      btnThemeToggle: document.getElementById('btn-theme-toggle'),
      themeIconSlot: document.getElementById('theme-icon-slot'),
      brandBackLink: document.getElementById('brand-back-link'),
      langSwitch: document.getElementById('lang-switch'),
      btnDetailBack: document.getElementById('btn-detail-back'),
      searchInput: document.getElementById('search-input'),
      searchClear: document.getElementById('search-clear'),
      searchHint: document.getElementById('search-hint'),
      navTabs: document.getElementById('nav-tabs'),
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
      sheetDragHandle: document.getElementById('sheet-drag-handle'),
      basemapWrap: document.getElementById('basemap-wrap'),
      basemapMobileBtn: document.getElementById('btn-basemap-mobile'),
      basemapMobileLabel: document.getElementById('basemap-mobile-label'),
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
    this.applyStaticTranslations();
    this.syncThemeButton();
    this.syncLangButtons();
    this.bindEvents();
    this.bindSheetSwipeGesture();
    this.syncLegendVisibility();
  }

  isDesktop() {
    return window.innerWidth > 860;
  }

  mountStaticIcons() {
    document.querySelectorAll('[data-icon]').forEach((el) => {
      const name = el.dataset.icon;
      const size = Number(el.dataset.size || 16);
      el.innerHTML = icon(name, size);
    });
  }

  syncThemeButton() {
    const isDark = this.theme === 'dark';
    this.els.themeIconSlot.innerHTML = icon(isDark ? 'sun' : 'moon', 15);
    const label = t(this.lang, isDark ? 'toggleThemeLight' : 'toggleThemeDark');
    this.els.btnThemeToggle.setAttribute('aria-label', label);
    this.els.btnThemeToggle.title = label;
  }

  syncLangButtons() {
    this.els.langSwitch.querySelectorAll('.lang-btn').forEach((btn) => {
      const active = btn.dataset.lang === this.lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    this.els.brandBackLink.href = `https://rdhgstwn.dev/${this.lang}`;
  }

  applyStaticTranslations() {
    document.documentElement.lang = t(this.lang, 'htmlLang');
    document.title = t(this.lang, 'pageTitle');

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(this.lang, el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      el.innerHTML = t(this.lang, el.dataset.i18nHtml);
    });

    this.els.brandBackLink.title = t(this.lang, 'backPortfolioTitle');
    this.els.btnOpenFloating.setAttribute('aria-label', t(this.lang, 'openPanelAria'));
    this.els.btnMobileDrawer.setAttribute('aria-label', t(this.lang, 'openDrawerAria'));
    this.els.btnCollapse.title = t(this.lang, 'collapsePanel');
    this.els.btnCollapse.setAttribute('aria-label', t(this.lang, 'collapsePanel'));
    this.els.btnMobileClose.title = t(this.lang, 'closePanel');
    this.els.btnMobileClose.setAttribute('aria-label', t(this.lang, 'closePanel'));
    this.els.langSwitch.setAttribute('aria-label', t(this.lang, 'languageLabel'));
    this.els.searchInput.placeholder = t(this.lang, 'searchPlaceholder');
    this.els.searchInput.setAttribute('aria-label', t(this.lang, 'searchAria'));
    this.els.searchClear.setAttribute('aria-label', t(this.lang, 'searchClear'));
    this.els.navTabs.setAttribute('aria-label', t(this.lang, 'navAria'));
    this.els.catPills.setAttribute('aria-label', t(this.lang, 'catAria'));
    this.els.subFilters.setAttribute('aria-label', t(this.lang, 'subAria'));
    this.els.basemapSwitch.setAttribute('aria-label', t(this.lang, 'basemapAria'));

    this.els.btnZoomIn.title = t(this.lang, 'zoomIn');
    this.els.btnZoomIn.setAttribute('aria-label', t(this.lang, 'zoomIn'));
    this.els.btnZoomOut.title = t(this.lang, 'zoomOut');
    this.els.btnZoomOut.setAttribute('aria-label', t(this.lang, 'zoomOut'));
    this.els.btnResetView.title = t(this.lang, 'resetView');
    this.els.btnResetView.setAttribute('aria-label', t(this.lang, 'resetView'));
    this.els.btnLocate.title = t(this.lang, 'locateMe');
    this.els.btnLocate.setAttribute('aria-label', t(this.lang, 'locateMe'));

    const isFs = Boolean(document.fullscreenElement);
    const fsLabel = t(this.lang, isFs ? 'fullscreenExit' : 'fullscreenEnter');
    this.els.btnFullscreen.title = fsLabel;
    this.els.btnFullscreen.setAttribute('aria-label', fsLabel);

    this.syncThemeButton();
    this.syncLangButtons();
  }

  setTheme(theme) {
    this.theme = theme === 'dark' ? 'dark' : 'light';
    this.syncThemeButton();
  }

  setLang(lang, { activeLayerKeys, zonasiOpacity, currentBasemap, statsState }) {
    this.lang = lang === 'en' ? 'en' : 'id';
    this.applyStaticTranslations();
    this.renderCategoryPills();
    this.renderSubfilters();
    this.renderExploreList();
    this.renderLayerPanel(activeLayerKeys, zonasiOpacity);
    this.renderBasemapSwitcher(currentBasemap);
    this.renderLegend(activeLayerKeys);
    this.renderInfoStats(statsState);
    if (this.selectedItem) {
      this.renderDetailMarkup(this.selectedItem);
    }
  }

  bindEvents() {
    this.usedKeyboard = false;
    document.addEventListener('keydown', () => {
      this.usedKeyboard = true;
    });
    document.addEventListener('pointerdown', () => {
      this.usedKeyboard = false;
    });
    this.els.btnThemeToggle.addEventListener('click', () => {
      this.handlers.onToggleTheme?.();
    });

    // Bilingual switcher
    this.els.langSwitch.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.handlers.onChangeLang?.(btn.dataset.lang);
      });
    });

    // Tabs
    this.els.tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        this.switchTab(tab.dataset.tab);
      });
    });

    // Desktop collapse / expand
    this.els.btnCollapse.addEventListener('click', () => this.setDesktopCollapsed(true));
    this.els.btnOpenFloating.addEventListener('click', () => this.setDesktopCollapsed(false));

    // Unified Desktop Detail Back
    this.els.btnDetailBack.addEventListener('click', () => this.closeDetail());

    // Mobile drawer
    this.els.btnMobileDrawer.addEventListener('click', () => this.setMobileDrawerOpen(true));
    this.els.btnMobileClose.addEventListener('click', () => this.setMobileDrawerOpen(false));
    this.els.explorerScrim.addEventListener('click', () => this.setMobileDrawerOpen(false));

    // Mobile basemap popover trigger
    this.els.basemapMobileBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.setBasemapMenuOpen(!this.isBasemapMenuOpen);
    });

    document.addEventListener('click', (e) => {
      if (this.isBasemapMenuOpen && !this.els.basemapWrap.contains(e.target)) {
        this.setBasemapMenuOpen(false);
      }
    });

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

    // Keyboard shortcuts: '/' focuses search, Escape closes detail / drawer / basemap menu
    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        if (!this.isDesktop()) {
          this.setMobileDrawerOpen(true);
        } else {
          if (this.isCollapsedDesktop) this.setDesktopCollapsed(false);
          if (this.selectedItem) this.closeDetail();
        }
        this.switchTab('explore');
        setTimeout(() => this.els.searchInput.focus(), 60);
      } else if (e.key === 'Escape') {
        if (this.isBasemapMenuOpen) {
          this.setBasemapMenuOpen(false);
        } else if (this.selectedItem) {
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
      this.els.btnFullscreen.innerHTML = icon(isFs ? 'minimize' : 'maximize', 15);
      const label = t(this.lang, isFs ? 'fullscreenExit' : 'fullscreenEnter');
      this.els.btnFullscreen.setAttribute('aria-label', label);
      this.els.btnFullscreen.title = label;
    });

    window.addEventListener('resize', () => {
      if (this.isDesktop() && this.isMobileDrawerOpen) {
        this.setMobileDrawerOpen(false);
      }
      if (!this.isDesktop() && this.isLegendOpen) {
        this.isLegendOpen = false;
        this.syncLegendVisibility();
      }
      if (this.selectedItem) {
        this.syncDetailPresentation();
      }
    });
  }

  bindSheetSwipeGesture() {
    const sheet = this.els.detailSheet;
    const handle = this.els.sheetDragHandle;
    if (!sheet || !handle) return;

    let dragging = false;
    let startY = 0;
    let deltaY = 0;
    let startTime = 0;

    const resetSheet = () => {
      dragging = false;
      deltaY = 0;
      sheet.classList.remove('is-dragging');
      sheet.style.transform = '';
    };

    const onPointerDown = (e) => {
      if (this.isDesktop()) return;
      dragging = true;
      startY = e.clientY;
      deltaY = 0;
      startTime = Date.now();
      sheet.classList.add('is-dragging');
      handle.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e) => {
      if (!dragging) return;
      deltaY = Math.max(0, e.clientY - startY);
      sheet.style.transform = `translateY(${deltaY}px)`;
    };

    const onPointerEnd = () => {
      if (!dragging) return;
      const elapsed = Math.max(1, Date.now() - startTime);
      const velocity = deltaY / elapsed;
      const shouldClose = deltaY > 90 || velocity > 0.55;
      resetSheet();
      if (shouldClose) {
        this.closeDetail();
      }
    };

    handle.addEventListener('pointerdown', onPointerDown);
    handle.addEventListener('pointermove', onPointerMove);
    handle.addEventListener('pointerup', onPointerEnd);
    handle.addEventListener('pointercancel', resetSheet);
    handle.addEventListener('lostpointercapture', resetSheet);
  }

  setBasemapMenuOpen(open) {
    this.isBasemapMenuOpen = open;
    this.els.basemapWrap.classList.toggle('is-menu-open', open);
    this.els.basemapMobileBtn.setAttribute('aria-expanded', String(open));
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      this.els.app.requestFullscreen?.().catch(() => {
        this.showToast(t(this.lang, 'fullscreenDenied'));
      });
    } else {
      document.exitFullscreen?.();
    }
  }

  switchTab(tabName) {
    this.activeTab = tabName;
    this.els.tabs.forEach((tab) => {
      const active = tab.dataset.tab === tabName;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    this.els.panes.forEach((p) => {
      p.classList.toggle('is-active', p.id === `pane-${tabName}`);
    });
  }

  setDesktopCollapsed(collapsed) {
    this.isCollapsedDesktop = collapsed;
    this.els.app.classList.toggle('is-panel-collapsed', collapsed);
    this.els.collapsedBar.hidden = !collapsed;
    this.handlers.onPanelStateChange(!collapsed);
  }

  setMobileDrawerOpen(open) {
    this.isMobileDrawerOpen = open;
    this.els.explorer.classList.toggle('is-mobile-open', open);
    this.els.explorerScrim.classList.toggle('is-visible', open);
    if (open && !this.isDesktop()) {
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
      { key: 'wisata', label: t(this.lang, 'catWisata'), count: this.itemsByType.wisata.length },
      { key: 'penginapan', label: t(this.lang, 'catPenginapan'), count: this.itemsByType.penginapan.length },
      { key: 'titik', label: t(this.lang, 'catTitik'), count: this.itemsByType.titik.length }
    ];

    this.els.catPills.innerHTML = categories
      .map((c) => {
        const active = this.activeCategory === c.key;
        return `<button type="button" class="cat-pill${active ? ' is-active' : ''}" data-cat="${c.key}" aria-pressed="${active}">
          <span>${escapeHTML(c.label)}</span>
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
        { key: 'all', label: t(this.lang, 'subAll') },
        { key: 'Air Terjun', label: t(this.lang, 'subWaterfall') },
        { key: 'Campground', label: t(this.lang, 'subCampground') },
        { key: 'Telaga & Lembah', label: t(this.lang, 'subLakeValley') },
        { key: 'other', label: t(this.lang, 'subOther') }
      ];
    } else if (this.activeCategory === 'penginapan') {
      options = [
        { key: 'all', label: t(this.lang, 'subAllVillages') },
        { key: 'Gunung Sari', label: 'Gunung Sari' },
        { key: 'Gunung Picung', label: 'Gunung Picung' }
      ];
    } else if (this.activeCategory === 'titik') {
      options = [
        { key: 'all', label: t(this.lang, 'subAllTrails') },
        { key: 'Jalur Kawah Ratu', label: 'Jalur Kawah Ratu' },
        { key: 'Jalur Curug Seribu', label: 'Jalur Curug Seribu' }
      ];
    }

    this.els.subFilters.innerHTML = options
      .map((opt) => {
        const active = this.activeSubfilter === opt.key;
        return `<button type="button" class="sub-chip${active ? ' is-active' : ''}" data-sub="${escapeHTML(opt.key)}" aria-pressed="${active}">${escapeHTML(opt.label)}</button>`;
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
    if (q) {
      return this.allItems.filter((item) => {
        const p = item.props;
        const haystack = [
          p.nama,
          p.kategori,
          translateCategory(this.lang, p.kategori),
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

    this.els.catPills.hidden = isSearching;
    this.els.subFilters.hidden = isSearching;

    if (isSearching) {
      this.els.poiCountLabel.textContent = t(this.lang, 'searchResults', {
        count: items.length,
        query: this.searchQuery
      });
    } else {
      const labelKeyMap = {
        wisata: 'labelWisata',
        penginapan: 'labelPenginapan',
        titik: 'labelTitik'
      };
      this.els.poiCountLabel.textContent = t(this.lang, 'showingCount', {
        count: items.length,
        label: t(this.lang, labelKeyMap[this.activeCategory])
      });
    }

    if (!items.length) {
      this.els.poiList.innerHTML = `
        <div class="empty-state">
          <div class="empty-ico">${icon('search', 20)}</div>
          <p class="empty-title">${escapeHTML(t(this.lang, 'emptyTitle'))}</p>
          <p class="empty-desc">${escapeHTML(t(this.lang, 'emptyDesc'))}</p>
          <button type="button" class="btn-secondary" id="btn-reset-filter">${escapeHTML(t(this.lang, 'resetSearch'))}</button>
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
            ? `<span class="badge is-wisata"><span class="badge-dot"></span>${escapeHTML(translateCategory(this.lang, p.kategori))}</span>`
            : item.type === 'penginapan'
            ? `<span class="badge is-penginapan"><span class="badge-dot"></span>${escapeHTML(t(this.lang, 'villagePrefix'))} ${escapeHTML(p.desa)}</span>`
            : `<span class="badge is-titik"><span class="badge-dot"></span>${escapeHTML(p.jalur)} #${p.urutan}</span>`;

        const metricText =
          item.type === 'wisata'
            ? `${escapeHTML(p.htm_masuk)}`
            : item.type === 'penginapan'
            ? `${escapeHTML(p.harga_weekday)} ${escapeHTML(t(this.lang, 'perNight'))}`
            : `${escapeHTML(p.jarak_tempuh)} · ${escapeHTML(p.waktu_tempuh)}`;

        const secondaryLine =
          item.type === 'wisata'
            ? p.fasilitas
            : item.type === 'penginapan'
            ? `${t(this.lang, 'weekendLabel')} ${p.harga_weekend}`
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
          this.lastFocusedEl = row;
          if (!this.isDesktop()) {
            this.setMobileDrawerOpen(false);
          }
          this.handlers.onPickListItem(found);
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
              <span class="layer-label">${escapeHTML(t(this.lang, meta.labelKey))}${lazyTag}</span>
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
            `<div class="zonasi-mini-item"><span class="swatch is-polygon" style="--swatch:${ZONASI_COLORS[z]};--swatch-outline:${ZONASI_COLORS[z]}"></span><span>${escapeHTML(translateZone(this.lang, z))}</span></div>`
        ).join('');
        extra = `
          <div class="opacity-control">
            <div class="opacity-head">
              <label for="zonasi-opacity">${escapeHTML(t(this.lang, 'zonasiOpacity'))}</label>
              <span class="mono-val" id="zonasi-opacity-val">${pct}%</span>
            </div>
            <input type="range" id="zonasi-opacity" min="0" max="85" step="5" value="${pct}" aria-label="${escapeHTML(t(this.lang, 'zonasiOpacityAria'))}">
          </div>
          <div class="zonasi-mini-grid">${swatches}</div>`;
      }

      return `
        <section class="layer-section">
          <h3 class="layer-section-title">${icon(group.icon, 14)}<span>${escapeHTML(t(this.lang, group.titleKey))}</span></h3>
          <div class="layer-section-list">${rows}</div>
          ${extra}
        </section>`;
    }).join('');

    this.els.layerGroups.innerHTML = html;

    this.els.layerGroups.querySelectorAll('input[data-layer-key]').forEach((input) => {
      input.addEventListener('change', async () => {
        const key = input.dataset.layerKey;
        const statusEl = key === 'kontur' ? document.getElementById('status-kontur') : null;
        if (statusEl && input.checked) statusEl.textContent = t(this.lang, 'layerLoading');
        input.disabled = true;
        try {
          await this.handlers.onToggleLayer(key, input.checked);
          if (statusEl) statusEl.textContent = '';
        } catch (err) {
          input.checked = !input.checked;
          if (statusEl) statusEl.textContent = '';
          this.showToast(err.message || t(this.lang, 'layerLoadError'));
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
    const activeBm = BASEMAPS[activeId] || BASEMAPS.light;
    if (this.els.basemapMobileLabel) {
      this.els.basemapMobileLabel.textContent = t(this.lang, activeBm.labelKey);
    }

    this.els.basemapSwitch.innerHTML = Object.values(BASEMAPS)
      .map((bm) => {
        const active = bm.id === activeId;
        return `<button type="button" class="bm-btn${active ? ' is-active' : ''}" data-basemap="${bm.id}" aria-pressed="${active}">${escapeHTML(t(this.lang, bm.labelKey))}</button>`;
      })
      .join('');

    this.els.basemapSwitch.querySelectorAll('.bm-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.basemap;
        this.handlers.onSelectBasemap(id);
        this.renderBasemapSwitcher(id);
        this.setBasemapMenuOpen(false);
      });
    });
  }

  renderLegend(activeLayerKeys) {
    const activeEntries = Object.entries(LAYER_META).filter(([k]) => activeLayerKeys.has(k));

    if (!activeEntries.length) {
      this.els.legendBody.innerHTML = `<p class="legend-empty">${escapeHTML(t(this.lang, 'legendEmpty'))}</p>`;
      return;
    }

    let html = '<div class="legend-list">';
    activeEntries.forEach(([key, meta]) => {
      if (key === 'zonasi') {
        html += `<div class="legend-subhead">${escapeHTML(t(this.lang, 'legendZonasi'))}</div>`;
        ZONASI_ORDER.forEach((z) => {
          html += `<div class="legend-item">
            <span class="swatch is-polygon" style="--swatch:${ZONASI_COLORS[z]};--swatch-outline:${ZONASI_COLORS[z]}"></span>
            <span>${escapeHTML(translateZone(this.lang, z))}</span>
          </div>`;
        });
      } else {
        html += `<div class="legend-item">
          ${this.renderSwatch(meta)}
          <span>${escapeHTML(t(this.lang, meta.labelKey))}</span>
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
    const trackKm = (trackMeters / 1000).toFixed(1).replace('.', this.lang === 'id' ? ',' : '.');
    const totalHa = zonasiFeatures
      ? zonasiFeatures.reduce((acc, f) => acc + (f.properties.luas_ha || 0), 0)
      : null;

    this.els.infoStats.innerHTML = `
      <div class="stat-cell"><span class="stat-num">${wisataCount}</span><span class="stat-lbl">${escapeHTML(t(this.lang, 'statWisata'))}</span></div>
      <div class="stat-cell"><span class="stat-num">${penginapanCount}</span><span class="stat-lbl">${escapeHTML(t(this.lang, 'statStay'))}</span></div>
      <div class="stat-cell"><span class="stat-num">${titikCount}</span><span class="stat-lbl">${escapeHTML(t(this.lang, 'statWaypoint'))}</span></div>
      <div class="stat-cell"><span class="stat-num">${trackKm} km</span><span class="stat-lbl">${escapeHTML(t(this.lang, 'statTrack'))}</span></div>
      <div class="stat-cell is-wide">
        <span class="stat-num">${totalHa ? `${formatNumberID(totalHa)} ha` : escapeHTML(t(this.lang, 'layerLoading'))}</span>
        <span class="stat-lbl">${escapeHTML(t(this.lang, 'statZonasiTotal'))}</span>
      </div>`;

    if (zonasiFeatures) {
      this.els.infoZonasi.innerHTML = ZONASI_ORDER.map((z) => {
        const ft = zonasiFeatures.find((f) => f.properties.zona === z);
        const ha = ft ? formatNumberID(ft.properties.luas_ha) : '-';
        return `
          <div class="zonasi-stat-row">
            <span class="swatch is-polygon" style="--swatch:${ZONASI_COLORS[z]};--swatch-outline:${ZONASI_COLORS[z]}"></span>
            <span class="zonasi-stat-name">${escapeHTML(translateZone(this.lang, z))}</span>
            <span class="mono-val">${ha} ha</span>
          </div>`;
      }).join('');
    }
  }

  buildDetailHTML(item, includeOverlayClose = false) {
    const p = item.props;
    const coordStr = `${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}`;
    const gmaps = googleMapsUrl(p.lat, p.lng);

    let typeBadge = '';
    let subtitle = '';
    let metricsHTML = '';
    let bodyHTML = '';
    let pricingDisclaimer = '';

    if (item.type === 'wisata') {
      typeBadge = `<span class="detail-badge is-wisata"><span class="badge-dot"></span>${escapeHTML(translateCategory(this.lang, p.kategori))}</span>`;
      subtitle = t(this.lang, 'detailWisataSub');
      metricsHTML = `
        <div class="detail-metrics cols-3">
          <div class="metric-box"><span class="metric-lbl">${escapeHTML(t(this.lang, 'metricEntry'))}</span><span class="metric-val">${escapeHTML(p.htm_masuk)}</span></div>
          <div class="metric-box"><span class="metric-lbl">${escapeHTML(t(this.lang, 'metricMoto'))}</span><span class="metric-val">${escapeHTML(p.htm_motor)}</span></div>
          <div class="metric-box"><span class="metric-lbl">${escapeHTML(t(this.lang, 'metricCar'))}</span><span class="metric-val">${escapeHTML(p.htm_mobil)}</span></div>
        </div>`;
      pricingDisclaimer = `<p class="detail-note">${escapeHTML(t(this.lang, 'priceNoteWisata'))}</p>`;
      bodyHTML = `
        <p class="detail-desc">${escapeHTML(p.deskripsi)}</p>
        <div class="detail-kv">
          <div class="kv-row"><span class="kv-k">${escapeHTML(t(this.lang, 'kvFacilities'))}</span><span class="kv-v">${escapeHTML(p.fasilitas || '-')}</span></div>
          <div class="kv-row"><span class="kv-k">${escapeHTML(t(this.lang, 'kvCoords'))}</span><span class="kv-v mono-val">${coordStr}</span></div>
        </div>`;
    } else if (item.type === 'penginapan') {
      typeBadge = `<span class="detail-badge is-penginapan"><span class="badge-dot"></span>${escapeHTML(t(this.lang, 'detailStayBadge'))}</span>`;
      subtitle = t(this.lang, 'detailStaySub', { desa: p.desa });
      metricsHTML = `
        <div class="detail-metrics cols-2">
          <div class="metric-box"><span class="metric-lbl">${escapeHTML(t(this.lang, 'metricWeekday'))}</span><span class="metric-val">${escapeHTML(p.harga_weekday)}</span></div>
          <div class="metric-box"><span class="metric-lbl">${escapeHTML(t(this.lang, 'metricWeekend'))}</span><span class="metric-val">${escapeHTML(p.harga_weekend)}</span></div>
        </div>`;
      pricingDisclaimer = `<p class="detail-note">${escapeHTML(t(this.lang, 'priceNoteStay'))}</p>`;
      bodyHTML = `
        <div class="detail-kv">
          <div class="kv-row"><span class="kv-k">${escapeHTML(t(this.lang, 'kvVillage'))}</span><span class="kv-v">${escapeHTML(p.desa)}</span></div>
          <div class="kv-row"><span class="kv-k">${escapeHTML(t(this.lang, 'kvAddress'))}</span><span class="kv-v">${escapeHTML(p.alamat)}</span></div>
          <div class="kv-row"><span class="kv-k">${escapeHTML(t(this.lang, 'kvCoords'))}</span><span class="kv-v mono-val">${coordStr}</span></div>
        </div>`;
    } else {
      typeBadge = `<span class="detail-badge is-titik"><span class="badge-dot"></span>${escapeHTML(t(this.lang, 'detailTrailBadge', { jalur: p.jalur, urutan: p.urutan }))}</span>`;
      subtitle = p.keterangan;
      metricsHTML = `
        <div class="detail-metrics cols-2">
          <div class="metric-box"><span class="metric-lbl">${escapeHTML(t(this.lang, 'metricDist'))}</span><span class="metric-val">${escapeHTML(p.jarak_tempuh || '-')}</span></div>
          <div class="metric-box"><span class="metric-lbl">${escapeHTML(t(this.lang, 'metricTime'))}</span><span class="metric-val">${escapeHTML(p.waktu_tempuh || '-')}</span></div>
        </div>`;
      bodyHTML = `
        <p class="detail-desc">${escapeHTML(p.deskripsi)}</p>
        <div class="detail-kv">
          <div class="kv-row"><span class="kv-k">${escapeHTML(t(this.lang, 'kvTrail'))}</span><span class="kv-v">${escapeHTML(p.jalur)}</span></div>
          <div class="kv-row"><span class="kv-k">${escapeHTML(t(this.lang, 'kvCoords'))}</span><span class="kv-v mono-val">${coordStr}</span></div>
        </div>`;
    }

    const closeBtnHTML = includeOverlayClose
      ? `<button type="button" class="icon-circle-btn js-detail-close" aria-label="${escapeHTML(t(this.lang, 'closeDetail'))}">
           ${icon('x', 16)}
         </button>`
      : '';

    return `
      <div class="detail-media">
        <img src="${encodeURI(p.gambar)}" alt="${escapeHTML(p.nama)}" loading="eager" decoding="async">
        <div class="detail-media-top">
          ${typeBadge}
          ${closeBtnHTML}
        </div>
      </div>
      <div class="detail-body">
        <h2 class="detail-title">${escapeHTML(p.nama)}</h2>
        <p class="detail-sub">${escapeHTML(subtitle)}</p>
        ${metricsHTML}
        ${pricingDisclaimer}
        ${bodyHTML}
        <div class="detail-actions">
          <a href="${gmaps}" target="_blank" rel="noopener noreferrer" class="btn-primary">
            ${icon('navigation', 14)}
            <span>${escapeHTML(t(this.lang, 'openGmaps'))}</span>
            ${icon('arrowUpRight', 14)}
          </a>
          <div class="detail-secondary-actions">
            <button type="button" class="btn-secondary js-copy-coord">
              ${icon('copy', 14)}
              <span>${escapeHTML(t(this.lang, 'copyCoords'))}</span>
            </button>
            <button type="button" class="btn-secondary js-copy-link">
              ${icon('share', 14)}
              <span>${escapeHTML(t(this.lang, 'copyLink'))}</span>
            </button>
          </div>
        </div>
      </div>`;
  }

  bindDetailActionListeners(container, item) {
    const p = item.props;
    const coordStr = `${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}`;

    container.querySelector('.js-detail-close')?.addEventListener('click', () => this.closeDetail());
    container.querySelector('.js-copy-coord')?.addEventListener('click', () => {
      this.copyText(coordStr, t(this.lang, 'copiedCoords'));
    });
    container.querySelector('.js-copy-link')?.addEventListener('click', () => {
      const url = `${window.location.origin}${window.location.pathname}#${item.id}`;
      this.copyText(url, t(this.lang, 'copiedLink'));
    });
  }

  renderDetailMarkup(item) {
    // Desktop unified container
    this.els.explorerDetailContent.innerHTML = this.buildDetailHTML(item, false);
    this.bindDetailActionListeners(this.els.explorerDetailContent, item);

    // Mobile bottom sheet container
    this.els.detailContent.innerHTML = this.buildDetailHTML(item, true);
    this.bindDetailActionListeners(this.els.detailContent, item);
  }

  syncDetailPresentation() {
    const hasItem = Boolean(this.selectedItem);
    if (!hasItem) {
      this.els.explorer.classList.remove('is-detail-open');
      this.els.explorerDetail.setAttribute('aria-hidden', 'true');
      this.els.detailSheet.classList.remove('is-open');
      this.els.detailSheet.setAttribute('aria-hidden', 'true');
      return;
    }

    if (this.isDesktop()) {
      if (this.isCollapsedDesktop) {
        this.setDesktopCollapsed(false);
      }
      this.els.explorer.classList.add('is-detail-open');
      this.els.explorerDetail.setAttribute('aria-hidden', 'false');
      this.els.detailSheet.classList.remove('is-open');
      this.els.detailSheet.setAttribute('aria-hidden', 'true');
      this.els.explorerDetailContent.scrollTop = 0;
    } else {
      if (this.isLegendOpen) {
        this.isLegendOpen = false;
        this.syncLegendVisibility();
      }
      this.els.explorer.classList.remove('is-detail-open');
      this.els.explorerDetail.setAttribute('aria-hidden', 'true');
      this.els.detailSheet.classList.add('is-open');
      this.els.detailSheet.setAttribute('aria-hidden', 'false');
      this.els.detailSheet.scrollTop = 0;
    }
  }

  openDetail(item) {
    if (!this.lastFocusedEl) {
      this.lastFocusedEl = document.activeElement;
    }
    this.selectedItem = item;
    this.selectedItemId = item.id;
    this.renderExploreList();
    this.renderDetailMarkup(item);
    this.syncDetailPresentation();

    // Move focus cleanly only for keyboard navigation so mouse clicks stay distraction-free
    if (this.usedKeyboard) {
      requestAnimationFrame(() => {
        if (this.isDesktop()) {
          this.els.btnDetailBack?.focus({ preventScroll: true });
        } else {
          this.els.detailContent.querySelector('.js-detail-close')?.focus({ preventScroll: true });
        }
      });
    }
  }

  closeDetail(notify = true) {
    const wasOpen = Boolean(this.selectedItem);
    this.selectedItem = null;
    this.selectedItemId = null;
    this.syncDetailPresentation();
    if (wasOpen) {
      this.renderExploreList();
      if (this.lastFocusedEl && typeof this.lastFocusedEl.focus === 'function') {
        try {
          this.lastFocusedEl.focus({ preventScroll: true });
        } catch {
          // Ignore focus restore errors
        }
      }
      this.lastFocusedEl = null;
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
      this.showToast(t(this.lang, 'copyFailed'));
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
