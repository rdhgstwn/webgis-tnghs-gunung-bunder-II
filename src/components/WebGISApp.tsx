"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  extractPoiItems,
  fetchGeoJSON,
  multiLineLengthMeters,
  type BasemapId,
  type GeoJSONCollection,
  type LayerKey,
  type PoiItem,
  type PoiProperties,
  type PoiType,
  type SpatialDatasets,
  type ZonasiProperties,
} from "@/lib/geo";
import { DICTIONARY, getInitialLang, saveLang, type Lang } from "@/lib/i18n";
import { LAYER_META } from "@/lib/mapStyles";
import { useTheme } from "./ThemeProvider";
import { TopGlassHeader, type PanelTab } from "./TopGlassHeader";
import { ExplorerPanel } from "./ExplorerPanel";
import { MapCanvas3D, type MapCanvas3DHandle, type TelemetryData } from "./MapCanvas3D";
import { MapHudControls } from "./MapHudControls";
import { MobileBottomSheet } from "./MobileBottomSheet";

const DEFAULT_ACTIVE_LAYERS: LayerKey[] = (
  Object.values(LAYER_META)
    .filter((m) => m.defaultOn)
    .map((m) => m.key)
);

export function WebGISApp() {
  const { theme, toggleTheme } = useTheme();
  const mapRef = useRef<MapCanvas3DHandle>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [lang, setLangState] = useState<Lang>("id");
  const [activeTab, setActiveTab] = useState<PanelTab>("explore");
  const [isDesktopPanelOpen, setIsDesktopPanelOpen] = useState(true);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [is3D, setIs3D] = useState(false);
  const [basemap, setBasemap] = useState<BasemapId>("minimal");
  const [datasets, setDatasets] = useState<SpatialDatasets | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingKontur, setLoadingKontur] = useState(false);
  const [activeLayers, setActiveLayers] = useState<Set<LayerKey>>(
    () => new Set(DEFAULT_ACTIVE_LAYERS)
  );
  const [zonasiOpacity, setZonasiOpacity] = useState(0.18);
  const [selectedItem, setSelectedItem] = useState<PoiItem | null>(null);
  const [telemetry, setTelemetry] = useState<TelemetryData>({
    lat: -6.6975,
    lng: 106.6935,
    elevation: null,
  });
  const [bearing, setBearing] = useState(0);
  const [isLocating, setIsLocating] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3000);
  }, []);

  // Initialize persisted language & theme-synced initial basemap
  useEffect(() => {
    const initLang = getInitialLang();
    const isInitDark = document.documentElement.classList.contains("dark");
    document.documentElement.lang = initLang;
    document.title = DICTIONARY[initLang].pageTitle;

    const id = requestAnimationFrame(() => {
      if (initLang !== "id") setLangState(initLang);
      if (isInitDark) setBasemap("dark");
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const handleChangeLang = useCallback((next: Lang) => {
    setLangState(next);
    saveLang(next);
    document.documentElement.lang = next;
    document.title = DICTIONARY[next].pageTitle;
  }, []);

  const handleThemeToggle = useCallback(() => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    toggleTheme();
    setBasemap((prev) => {
      if (nextTheme === "dark" && prev === "minimal") return "dark";
      if (nextTheme === "light" && prev === "dark") return "minimal";
      return prev;
    });
  }, [theme, toggleTheme]);

  // Load core lightweight GeoJSON in parallel + async non-blocking Zonasi
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [
          wisata,
          penginapan,
          titik,
          track,
          jalan,
          sungai,
          pemukiman,
          batas,
        ] = await Promise.all([
          fetchGeoJSON<GeoJSONCollection<PoiProperties>>(LAYER_META.wisata.file),
          fetchGeoJSON<GeoJSONCollection<PoiProperties>>(LAYER_META.penginapan.file),
          fetchGeoJSON<GeoJSONCollection<PoiProperties>>(LAYER_META.titik.file),
          fetchGeoJSON<GeoJSONCollection<Record<string, unknown>>>(LAYER_META.track.file),
          fetchGeoJSON<GeoJSONCollection<{ nama: string }>>(LAYER_META.jalan.file),
          fetchGeoJSON<GeoJSONCollection<{ nama: string }>>(LAYER_META.sungai.file),
          fetchGeoJSON<GeoJSONCollection<{ nama: string; keterangan: string }>>(
            LAYER_META.pemukiman.file
          ),
          fetchGeoJSON<GeoJSONCollection<{ nama: string }>>(LAYER_META.batas.file),
        ]);

        if (cancelled) return;
        const core: SpatialDatasets = {
          wisata,
          penginapan,
          titik,
          track,
          jalan,
          sungai,
          pemukiman,
          batas,
          zonasi: null,
          kontur: null,
        };
        setDatasets(core);
        setLoading(false);

        // Deep-link hash support (#wisata-07)
        const hashId = window.location.hash.replace(/^#/, "");
        if (hashId) {
          const combined = [
            ...extractPoiItems("wisata", wisata),
            ...extractPoiItems("penginapan", penginapan),
            ...extractPoiItems("titik", titik),
          ];
          const found = combined.find((it) => it.id === hashId);
          if (found) {
            setSelectedItem(found);
            setTimeout(() => mapRef.current?.flyToItem(found), 450);
          }
        }

        // Async load Zonasi polygon (480 KB)
        fetchGeoJSON<GeoJSONCollection<ZonasiProperties>>(LAYER_META.zonasi.file)
          .then((zonasi) => {
            if (cancelled) return;
            setDatasets((prev) => (prev ? { ...prev, zonasi } : prev));
          })
          .catch(() => {});
      } catch {
        if (!cancelled) {
          setLoading(false);
          showToast(DICTIONARY[lang].dataLoadError);
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const itemsByType = useMemo<Record<PoiType, PoiItem[]>>(() => {
    if (!datasets) return { wisata: [], penginapan: [], titik: [] };
    return {
      wisata: extractPoiItems("wisata", datasets.wisata),
      penginapan: extractPoiItems("penginapan", datasets.penginapan),
      titik: extractPoiItems("titik", datasets.titik),
    };
  }, [datasets]);

  const allItems = useMemo(
    () => [
      ...itemsByType.wisata,
      ...itemsByType.penginapan,
      ...itemsByType.titik,
    ],
    [itemsByType]
  );

  const trackMeters = useMemo(() => {
    if (!datasets?.track) return 0;
    return datasets.track.features.reduce(
      (sum, f) => sum + multiLineLengthMeters(f.geometry.coordinates),
      0
    );
  }, [datasets]);

  const handleSelectItem = useCallback((item: PoiItem) => {
    setSelectedItem(item);
    setActiveTab("explore");
    setActiveLayers((prev) => {
      if (prev.has(item.layerKey)) return prev;
      const next = new Set(prev);
      next.add(item.layerKey);
      return next;
    });
    if (window.innerWidth >= 768) {
      setIsDesktopPanelOpen(true);
    } else {
      setIsMobileDrawerOpen(false);
    }
    history.replaceState(null, "", `#${item.id}`);
    mapRef.current?.flyToItem(item);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedItem(null);
    if (window.location.hash) {
      history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      );
    }
  }, []);

  const handleSelectTab = useCallback((tab: PanelTab) => {
    setActiveTab(tab);
    setSelectedItem(null);
    setIsDesktopPanelOpen(true);
  }, []);

  const handleToggleLayer = useCallback(
    async (key: LayerKey, checked: boolean) => {
      if (key === "kontur" && checked && !datasets?.kontur) {
        setLoadingKontur(true);
        try {
          const kontur = await fetchGeoJSON<
            GeoJSONCollection<{ elevasi: number | string }>
          >(LAYER_META.kontur.file);
          setDatasets((prev) => (prev ? { ...prev, kontur } : prev));
        } catch {
          showToast(DICTIONARY[lang].dataLoadError);
          setLoadingKontur(false);
          return;
        }
        setLoadingKontur(false);
      }
      setActiveLayers((prev) => {
        const next = new Set(prev);
        if (checked) next.add(key);
        else next.delete(key);
        return next;
      });
    },
    [datasets, lang, showToast]
  );

  const handleCopy = useCallback(
    async (text: string, successMsg: string) => {
      try {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
      } catch {
        showToast(DICTIONARY[lang].copyFailed);
      }
    },
    [lang, showToast]
  );

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {
        showToast(DICTIONARY[lang].fullscreenDenied);
      });
    } else {
      document.exitFullscreen?.();
    }
  }, [lang, showToast]);

  // Global keyboard shortcuts: '/' or Cmd+K focuses search, Escape closes detail/drawer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (
        (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") ||
        ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")
      ) {
        e.preventDefault();
        setSelectedItem(null);
        setActiveTab("explore");
        if (window.innerWidth >= 768) {
          setIsDesktopPanelOpen(true);
        } else {
          setIsMobileDrawerOpen(true);
        }
        setTimeout(() => searchInputRef.current?.focus(), 80);
      } else if (e.key === "Escape") {
        if (selectedItem) {
          handleCloseDetail();
        } else if (isMobileDrawerOpen) {
          setIsMobileDrawerOpen(false);
        }
      }
    };

    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("fullscreenchange", onFsChange);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("fullscreenchange", onFsChange);
    };
  }, [selectedItem, isMobileDrawerOpen, handleCloseDetail]);

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-bg">
      {/* Full-bleed MapLibre GL v5 3D WebGL Map */}
      <MapCanvas3D
        ref={mapRef}
        datasets={datasets}
        allItems={allItems}
        activeLayers={activeLayers}
        basemap={basemap}
        theme={theme}
        lang={lang}
        is3D={is3D}
        zonasiOpacity={zonasiOpacity}
        selectedItemId={selectedItem?.id ?? null}
        isPanelOpen={isDesktopPanelOpen}
        onSelectItem={handleSelectItem}
        onTelemetry={setTelemetry}
        onBearingChange={setBearing}
      />

      {/* 1:1 rdhgstwn.dev Top Full-Width Floating Liquid-Glass Capsule */}
      <TopGlassHeader
        lang={lang}
        onChangeLang={handleChangeLang}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        isPanelOpen={isDesktopPanelOpen}
        onTogglePanel={() => setIsDesktopPanelOpen((v) => !v)}
        isMobileDrawerOpen={isMobileDrawerOpen}
        onToggleMobileDrawer={() => {
          setIsMobileDrawerOpen((v) => !v);
          if (!isMobileDrawerOpen) setSelectedItem(null);
        }}
        is3D={is3D}
        onToggle3D={() => setIs3D((v) => !v)}
        onThemeToggle={handleThemeToggle}
      />

      {/* Floating Left Explorer + Unified Desktop Detail Panel (and Mobile Drawer) */}
      <ExplorerPanel
        lang={lang}
        onChangeLang={handleChangeLang}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        isDesktopOpen={isDesktopPanelOpen}
        isMobileOpen={isMobileDrawerOpen}
        onCloseMobile={() => setIsMobileDrawerOpen(false)}
        loading={loading}
        itemsByType={itemsByType}
        allItems={allItems}
        selectedItem={selectedItem}
        onSelectItem={handleSelectItem}
        onCloseDetail={handleCloseDetail}
        activeLayers={activeLayers}
        loadingKontur={loadingKontur}
        onToggleLayer={handleToggleLayer}
        zonasiOpacity={zonasiOpacity}
        onZonasiOpacityChange={setZonasiOpacity}
        trackMeters={trackMeters}
        zonasiFeatures={datasets?.zonasi?.features ?? null}
        searchInputRef={searchInputRef}
        onCopy={handleCopy}
      />

      {/* Mobile Spring Drag-to-Dismiss Bottom Sheet */}
      <MobileBottomSheet
        item={selectedItem}
        lang={lang}
        onClose={handleCloseDetail}
        onCopy={handleCopy}
      />

      {/* Floating Map Controls: Legend, Basemap Dock, Telemetry Pill, Vertical Toolbar */}
      <MapHudControls
        lang={lang}
        basemap={basemap}
        onSelectBasemap={setBasemap}
        activeLayers={activeLayers}
        isPanelOpen={isDesktopPanelOpen}
        telemetry={telemetry}
        bearing={bearing}
        isLocating={isLocating}
        isFullscreen={isFullscreen}
        onZoomIn={() => mapRef.current?.zoomIn()}
        onZoomOut={() => mapRef.current?.zoomOut()}
        onResetNorth={() => mapRef.current?.resetNorth()}
        onResetView={() => mapRef.current?.resetView()}
        onLocate={() =>
          mapRef.current?.locateUser({
            onStart: () => setIsLocating(true),
            onSuccess: () => {
              setIsLocating(false);
              showToast(DICTIONARY[lang].locateSuccess);
            },
            onError: (msg) => {
              setIsLocating(false);
              showToast(msg);
            },
          })
        }
        onToggleFullscreen={handleToggleFullscreen}
      />

      {/* Non-Blocking Toast Pill */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key="toast"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-16 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-xs font-medium text-bg shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
