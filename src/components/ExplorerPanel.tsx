"use client";

import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  ArrowLeft,
  ChevronRight,
  Compass,
  Info,
  Layers,
  Map as MapIcon,
  MapPin,
  Route,
  Search,
  X,
} from "lucide-react";
import {
  formatNumberID,
  type LayerKey,
  type PoiItem,
  type PoiType,
  type ZonasiProperties,
  type GeoJSONFeature,
} from "@/lib/geo";
import { DICTIONARY, formatTemplate, type Lang } from "@/lib/i18n";
import {
  LAYER_GROUPS,
  LAYER_META,
  ZONASI_COLORS,
  ZONASI_ORDER,
  type LayerMetaItem,
} from "@/lib/mapStyles";
import type { PanelTab } from "./TopGlassHeader";
import { DetailContent } from "./DetailContent";

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface ExplorerPanelProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  activeTab: PanelTab;
  onSelectTab: (tab: PanelTab) => void;
  isDesktopOpen: boolean;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  loading: boolean;
  itemsByType: Record<PoiType, PoiItem[]>;
  allItems: PoiItem[];
  selectedItem: PoiItem | null;
  onSelectItem: (item: PoiItem) => void;
  onCloseDetail: () => void;
  activeLayers: Set<LayerKey>;
  loadingKontur: boolean;
  onToggleLayer: (key: LayerKey, checked: boolean) => void;
  zonasiOpacity: number;
  onZonasiOpacityChange: (val: number) => void;
  trackMeters: number;
  zonasiFeatures: GeoJSONFeature<ZonasiProperties>[] | null;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onCopy: (text: string, msg: string) => void;
}

export function LayerSwatch({ meta }: { meta: LayerMetaItem }) {
  switch (meta.swatchType) {
    case "point":
      return (
        <span
          className="inline-block h-2.5 w-2.5 shrink-0 rounded-full border-2 border-bg ring-1 ring-border-strong"
          style={{ backgroundColor: meta.color }}
        />
      );
    case "line":
      return (
        <span
          className="inline-block h-[2.5px] w-4 shrink-0 rounded-full"
          style={{ backgroundColor: meta.color }}
        />
      );
    case "thin-line":
      return (
        <span
          className="inline-block h-[1.5px] w-4 shrink-0 rounded-full"
          style={{ backgroundColor: meta.color }}
        />
      );
    case "dashed-line":
      return (
        <span
          className="inline-block w-4 shrink-0 border-t-2 border-dashed"
          style={{ borderColor: meta.color }}
        />
      );
    case "road":
      return (
        <span className="inline-block h-1 w-4 shrink-0 rounded-full border border-ink-subtle bg-bg" />
      );
    case "boundary":
      return (
        <span className="inline-block h-2.5 w-4 shrink-0 rounded-[2px] border border-dashed border-ink opacity-75" />
      );
    case "gradient":
      return (
        <span
          className="inline-block h-2.5 w-3.5 shrink-0 rounded-[3px] border border-border-strong"
          style={{
            background:
              "linear-gradient(135deg, #476b5e 0%, #6e8c80 42%, #b5a27d 74%, #a86b5e 100%)",
          }}
        />
      );
    default:
      return (
        <span
          className="inline-block h-2.5 w-3.5 shrink-0 rounded-[3px] border border-border-strong opacity-80"
          style={{ backgroundColor: meta.color }}
        />
      );
  }
}

export function ExplorerPanel({
  lang,
  onChangeLang,
  activeTab,
  onSelectTab,
  isDesktopOpen,
  isMobileOpen,
  onCloseMobile,
  loading,
  itemsByType,
  allItems,
  selectedItem,
  onSelectItem,
  onCloseDetail,
  activeLayers,
  loadingKontur,
  onToggleLayer,
  zonasiOpacity,
  onZonasiOpacityChange,
  trackMeters,
  zonasiFeatures,
  searchInputRef,
  onCopy,
}: ExplorerPanelProps) {
  const t = DICTIONARY[lang];
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<PoiType>("wisata");
  const [activeSubfilter, setActiveSubfilter] = useState<string>("all");
  const scrollRef = useRef<HTMLDivElement>(null);

  const subfilterOptions = useMemo(() => {
    if (activeCategory === "wisata") {
      return [
        { key: "all", label: t.subAll },
        { key: "Air Terjun", label: t.subWaterfall },
        { key: "Campground", label: t.subCampground },
        { key: "Telaga & Lembah", label: t.subLakeValley },
        { key: "other", label: t.subOther },
      ];
    }
    if (activeCategory === "penginapan") {
      return [
        { key: "all", label: t.subAllVillages },
        { key: "Gunung Sari", label: "Gunung Sari" },
        { key: "Gunung Picung", label: "Gunung Picung" },
      ];
    }
    return [
      { key: "all", label: t.subAllTrails },
      { key: "Jalur Kawah Ratu", label: "Jalur Kawah Ratu" },
      { key: "Jalur Curug Seribu", label: "Jalur Curug Seribu" },
    ];
  }, [activeCategory, t]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) {
      return allItems.filter((item) => {
        const p = item.props;
        const hay = [
          p.nama,
          p.kategori,
          t.kategoriNames[p.kategori || ""],
          p.desa,
          p.jalur,
          p.fasilitas,
          p.keterangan,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      });
    }

    const source = itemsByType[activeCategory] || [];
    if (activeSubfilter === "all") return source;
    return source.filter((item) => {
      const p = item.props;
      if (activeCategory === "wisata") {
        if (activeSubfilter === "other") {
          return !["Air Terjun", "Campground", "Telaga & Lembah"].includes(
            p.kategori || ""
          );
        }
        return p.kategori === activeSubfilter;
      }
      if (activeCategory === "penginapan") return p.desa === activeSubfilter;
      return p.jalur === activeSubfilter;
    });
  }, [query, allItems, itemsByType, activeCategory, activeSubfilter, t]);

  const totalHa = useMemo(() => {
    if (!zonasiFeatures) return null;
    return zonasiFeatures.reduce((acc, f) => acc + (f.properties.luas_ha || 0), 0);
  }, [zonasiFeatures]);

  const trackKm = (trackMeters / 1000)
    .toFixed(1)
    .replace(".", lang === "id" ? "," : ".");

  const groupIcon = (key: string) => {
    if (key === "wisata") return <MapPin className="h-3.5 w-3.5" />;
    if (key === "jalur") return <Route className="h-3.5 w-3.5" />;
    if (key === "zonasi") return <Layers className="h-3.5 w-3.5" />;
    return <MapIcon className="h-3.5 w-3.5" />;
  };

  const countStatus = query.trim()
    ? formatTemplate(t.searchResults, {
        count: filteredItems.length,
        query: query.trim(),
      })
    : formatTemplate(t.showingCount, {
        count: filteredItems.length,
        label:
          activeCategory === "wisata"
            ? t.labelWisata
            : activeCategory === "penginapan"
              ? t.labelPenginapan
              : t.labelTitik,
      });

  const panelBody = (
    <div className="flex h-full min-h-0 flex-col">
      {/* Unified Desktop Detail View replaces list cleanly inside single glass card */}
      <AnimatePresence mode="wait" initial={false}>
        {selectedItem && !isMobileOpen ? (
          <motion.div
            key={`detail-${selectedItem.id}`}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-border px-3 py-2.5">
              <button
                type="button"
                onClick={onCloseDetail}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:border-border-strong hover:bg-surface-subtle"
              >
                <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
                <span>{t.backToList}</span>
              </button>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-subtle">
                {selectedItem.id}
              </span>
            </div>

            <div className="thin-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <DetailContent item={selectedItem} lang={lang} onCopy={onCopy} />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="explorer-list-shell"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            className="flex min-h-0 flex-1 flex-col"
          >
            {/* Compact Area Subtitle & Search */}
            <div className="shrink-0 space-y-2.5 border-b border-border px-3.5 pb-3 pt-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-medium text-ink-subtle">
                  {t.siteSubtitle}
                </span>

                {/* Mobile Drawer Language Switcher */}
                <div className="flex items-center gap-1 rounded-full border border-border bg-surface p-0.5 font-mono text-[10.5px] font-semibold md:hidden">
                  {(["id", "en"] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => onChangeLang(code)}
                      className={`inline-flex h-6 w-7 items-center justify-center rounded-full uppercase ${
                        lang === code ? "bg-ink text-bg" : "text-ink-subtle"
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>

              {/* Search Pill */}
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (activeTab !== "explore" && e.target.value.trim()) {
                      onSelectTab("explore");
                    }
                  }}
                  placeholder={t.searchPlaceholder}
                  aria-label={t.searchAria}
                  className="h-10 w-full rounded-full border border-border bg-surface pl-9 pr-9 text-[13px] text-ink placeholder:text-ink-subtle focus:border-ink focus:bg-bg focus:outline-none"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label={t.searchClear}
                    className="absolute right-1.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-ink-subtle hover:bg-surface-subtle hover:text-ink"
                  >
                    <X aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <kbd
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-border bg-bg px-1.5 py-0.5 font-mono text-[10.5px] text-ink-subtle md:inline-block"
                  >
                    /
                  </kbd>
                )}
              </div>

              {/* Mobile / Tablet 3-Tab Switcher (hidden on lg+ because TopGlassHeader holds the tabs) */}
              <div
                role="tablist"
                className="grid grid-cols-3 gap-1 rounded-full border border-border bg-surface p-0.5 lg:hidden"
              >
                {(
                  [
                    { id: "explore", label: t.tabExplore, Icon: Compass },
                    { id: "layers", label: t.tabLayers, Icon: Layers },
                    { id: "info", label: t.tabInfo, Icon: Info },
                  ] as const
                ).map(({ id, label, Icon }) => {
                  const active = activeTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => onSelectTab(id)}
                      className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition-colors ${
                        active
                          ? "bg-ink text-bg"
                          : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      <Icon aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Tab Content */}
            <div
              ref={scrollRef}
              className="thin-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain"
            >
              {activeTab === "explore" && (
                <div>
                  {!query.trim() && (
                    <div className="space-y-2 px-3.5 pt-3">
                      {/* Category Pills with Spring layoutId */}
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            {
                              key: "wisata",
                              label: t.catWisata,
                              count: itemsByType.wisata.length,
                            },
                            {
                              key: "penginapan",
                              label: t.catPenginapan,
                              count: itemsByType.penginapan.length,
                            },
                            {
                              key: "titik",
                              label: t.catTitik,
                              count: itemsByType.titik.length,
                            },
                          ] as const
                        ).map((cat) => {
                          const active = activeCategory === cat.key;
                          return (
                            <button
                              key={cat.key}
                              type="button"
                              aria-pressed={active}
                              onClick={() => {
                                setActiveCategory(cat.key);
                                setActiveSubfilter("all");
                              }}
                              className={`relative inline-flex min-h-9 items-center justify-center gap-1 overflow-hidden rounded-full border px-2 text-xs font-semibold transition-colors ${
                                active
                                  ? "border-ink text-bg"
                                  : "border-border text-ink-muted hover:border-border-strong hover:text-ink"
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="webgis-cat-pill"
                                  transition={{
                                    type: "spring",
                                    stiffness: 380,
                                    damping: 32,
                                  }}
                                  className="absolute inset-0 -z-0 bg-ink"
                                />
                              )}
                              <span className="relative z-10">{cat.label}</span>
                              <span className="relative z-10 font-mono text-[10.5px] opacity-75 tabular-nums">
                                {cat.count}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Sub-Filter Chips */}
                      <div className="flex flex-wrap gap-1.5 pb-1">
                        {subfilterOptions.map((opt) => {
                          const active = activeSubfilter === opt.key;
                          return (
                            <button
                              key={opt.key}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setActiveSubfilter(opt.key)}
                              className={`min-h-7 rounded-full border px-2.5 text-[11.5px] transition-colors ${
                                active
                                  ? "border-border-strong bg-surface-subtle font-semibold text-ink"
                                  : "border-border text-ink-muted hover:bg-surface hover:text-ink"
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Count Status */}
                  <div
                    aria-live="polite"
                    className="border-b border-border px-3.5 py-2 font-mono text-[11px] text-ink-subtle"
                  >
                    {loading ? t.loadingLocations : countStatus}
                  </div>

                  {/* POI Rows */}
                  {loading ? (
                    <div className="space-y-2.5 p-3.5">
                      {[1, 2, 3, 4].map((n) => (
                        <div
                          key={n}
                          className="h-[72px] animate-pulse rounded-xl bg-surface"
                        />
                      ))}
                    </div>
                  ) : filteredItems.length === 0 ? (
                    <div className="px-5 py-10 text-center">
                      <p className="font-display text-sm font-bold text-ink">
                        {t.emptyTitle}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                        {t.emptyDesc}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setQuery("");
                          setActiveSubfilter("all");
                        }}
                        className="mt-4 inline-flex min-h-9 items-center rounded-full bg-ink px-4 text-xs font-semibold text-bg"
                      >
                        {t.resetSearch}
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-border">
                      {filteredItems.map((item) => {
                        const p = item.props;
                        const isSel = selectedItem?.id === item.id;
                        const dotColor =
                          item.type === "wisata"
                            ? "bg-[var(--cat-wisata)]"
                            : item.type === "penginapan"
                              ? "bg-[var(--cat-stay)]"
                              : "bg-[var(--cat-trail)]";

                        const tagLabel =
                          item.type === "wisata"
                            ? t.kategoriNames[p.kategori || ""] || p.kategori
                            : item.type === "penginapan"
                              ? `${t.villagePrefix} ${p.desa}`
                              : `${p.jalur} #${p.urutan}`;

                        const metric =
                          item.type === "wisata"
                            ? p.htm_masuk
                            : item.type === "penginapan"
                              ? `${p.harga_weekday} ${t.perNight}`
                              : `${p.jarak_tempuh} · ${p.waktu_tempuh}`;

                        const subline =
                          item.type === "wisata"
                            ? p.fasilitas
                            : item.type === "penginapan"
                              ? `${t.weekendLabel} ${p.harga_weekend}`
                              : p.keterangan;

                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              onSelectItem(item);
                              if (isMobileOpen) onCloseMobile();
                            }}
                            className={`group flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors ${
                              isSel ? "bg-surface-subtle" : "hover:bg-surface"
                            }`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={encodeURI(p.gambar)}
                              alt=""
                              loading="lazy"
                              className="h-13 w-13 shrink-0 rounded-xl border border-border bg-surface-subtle object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="truncate font-display text-[14px] font-bold tracking-[-0.02em] text-ink">
                                {p.nama}
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2 py-0.5 text-[10.5px] font-semibold text-ink-muted">
                                  <span
                                    className={`h-1.5 w-1.5 rounded-full ${dotColor}`}
                                  />
                                  <span>{tagLabel}</span>
                                </span>
                                <span className="font-mono text-[11px] font-medium tabular-nums text-ink-muted">
                                  {metric}
                                </span>
                              </div>
                              <p className="mt-1 truncate text-[11.5px] text-ink-subtle">
                                {subline}
                              </p>
                            </div>
                            <ChevronRight
                              aria-hidden="true"
                              className="h-4 w-4 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-ink"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "layers" && (
                <div>
                  <p className="border-b border-border px-3.5 py-3 text-xs leading-relaxed text-ink-muted">
                    {t.layersLead}
                  </p>
                  <div className="divide-y divide-border">
                    {LAYER_GROUPS.map((group) => {
                      const entries = Object.values(LAYER_META).filter(
                        (m) => m.group === group.key
                      );
                      return (
                        <section key={group.key} className="p-3.5">
                          <h3 className="mb-2.5 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-subtle">
                            {groupIcon(group.key)}
                            <span>{String(t[group.titleKey])}</span>
                          </h3>
                          <div className="space-y-2">
                            {entries.map((meta) => {
                              const checked = activeLayers.has(meta.key);
                              const busy = meta.key === "kontur" && loadingKontur;
                              return (
                                <label
                                  key={meta.key}
                                  className="flex min-h-8 cursor-pointer items-center gap-2.5"
                                >
                                  <LayerSwatch meta={meta} />
                                  <span className="flex-1 text-[13px] font-medium text-ink">
                                    {String(t[meta.labelKey])}
                                    {busy && (
                                      <span className="ml-1.5 font-mono text-[11px] text-ink-subtle">
                                        {t.layerLoading}
                                      </span>
                                    )}
                                  </span>
                                  <button
                                    type="button"
                                    role="switch"
                                    aria-checked={checked}
                                    disabled={busy}
                                    onClick={() => onToggleLayer(meta.key, !checked)}
                                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
                                      checked
                                        ? "border-ink bg-ink"
                                        : "border-border bg-surface-subtle"
                                    }`}
                                  >
                                    <span
                                      className={`inline-block h-3.5 w-3.5 rounded-full transition-transform ${
                                        checked
                                          ? "translate-x-[18px] bg-bg"
                                          : "translate-x-[2px] bg-ink-subtle"
                                      }`}
                                    />
                                  </button>
                                </label>
                              );
                            })}
                          </div>

                          {group.key === "zonasi" && (
                            <div className="mt-3 space-y-2.5">
                              <div className="rounded-xl border border-border bg-surface p-2.5">
                                <div className="mb-1.5 flex items-center justify-between text-xs text-ink-muted">
                                  <label htmlFor="zonasi-opacity-slider">
                                    {t.zonasiOpacity}
                                  </label>
                                  <span className="font-mono tabular-nums text-ink">
                                    {Math.round(zonasiOpacity * 100)}%
                                  </span>
                                </div>
                                <input
                                  id="zonasi-opacity-slider"
                                  type="range"
                                  min={0}
                                  max={85}
                                  step={5}
                                  value={Math.round(zonasiOpacity * 100)}
                                  onChange={(e) =>
                                    onZonasiOpacityChange(Number(e.target.value) / 100)
                                  }
                                  className="w-full cursor-pointer accent-ink"
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-1.5">
                                {ZONASI_ORDER.map((z) => (
                                  <div
                                    key={z}
                                    className="flex min-w-0 items-center gap-1.5 text-[11.5px] text-ink-muted"
                                  >
                                    <span
                                      className="h-2.5 w-3 shrink-0 rounded-[3px]"
                                      style={{ backgroundColor: ZONASI_COLORS[z] }}
                                    />
                                    <span className="truncate">
                                      {t.zonasiNames[z] || z}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </section>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === "info" && (
                <div className="divide-y divide-border">
                  <section className="p-4">
                    <h2 className="font-display text-[15px] font-bold tracking-[-0.02em] text-ink">
                      {t.infoSummaryTitle}
                    </h2>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted">
                      {t.infoSummaryBody}
                    </p>
                  </section>

                  <section className="p-4">
                    <h2 className="font-display text-[15px] font-bold tracking-[-0.02em] text-ink">
                      {t.infoStatsTitle}
                    </h2>
                    <div className="mt-2.5 grid grid-cols-2 gap-2">
                      <div className="rounded-xl border border-border bg-surface p-2.5">
                        <div className="font-mono text-base font-semibold tabular-nums text-ink">
                          {itemsByType.wisata.length}
                        </div>
                        <div className="text-[11px] text-ink-subtle">{t.statWisata}</div>
                      </div>
                      <div className="rounded-xl border border-border bg-surface p-2.5">
                        <div className="font-mono text-base font-semibold tabular-nums text-ink">
                          {itemsByType.penginapan.length}
                        </div>
                        <div className="text-[11px] text-ink-subtle">{t.statStay}</div>
                      </div>
                      <div className="rounded-xl border border-border bg-surface p-2.5">
                        <div className="font-mono text-base font-semibold tabular-nums text-ink">
                          {itemsByType.titik.length}
                        </div>
                        <div className="text-[11px] text-ink-subtle">{t.statWaypoint}</div>
                      </div>
                      <div className="rounded-xl border border-border bg-surface p-2.5">
                        <div className="font-mono text-base font-semibold tabular-nums text-ink">
                          {trackKm} km
                        </div>
                        <div className="text-[11px] text-ink-subtle">{t.statTrack}</div>
                      </div>
                      <div className="col-span-2 rounded-xl border border-border bg-surface p-2.5">
                        <div className="font-mono text-base font-semibold tabular-nums text-ink">
                          {totalHa ? `${formatNumberID(totalHa)} ha` : t.layerLoading}
                        </div>
                        <div className="text-[11px] text-ink-subtle">
                          {t.statZonasiTotal}
                        </div>
                      </div>
                    </div>
                  </section>

                  <section className="p-4">
                    <h2 className="font-display text-[15px] font-bold tracking-[-0.02em] text-ink">
                      {t.infoZonasiTitle}
                    </h2>
                    <div className="mt-2.5 space-y-2">
                      {ZONASI_ORDER.map((z) => {
                        const ft = zonasiFeatures?.find(
                          (f) => f.properties.zona === z
                        );
                        const ha = ft ? formatNumberID(ft.properties.luas_ha) : "-";
                        return (
                          <div
                            key={z}
                            className="flex items-center gap-2 text-xs"
                          >
                            <span
                              className="h-2.5 w-3 shrink-0 rounded-[3px]"
                              style={{ backgroundColor: ZONASI_COLORS[z] }}
                            />
                            <span className="flex-1 text-ink-muted">
                              {t.zonasiNames[z] || z}
                            </span>
                            <span className="font-mono tabular-nums text-ink">
                              {ha} ha
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  <section className="p-4">
                    <div
                      className="rounded-2xl border p-3.5"
                      style={{
                        backgroundColor: "var(--warn-bg)",
                        borderColor: "var(--warn-border)",
                      }}
                    >
                      <div
                        className="mb-1.5 flex items-center gap-1.5"
                        style={{ color: "var(--warn-ink)" }}
                      >
                        <AlertCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
                        <h3 className="font-display text-xs font-bold">
                          {t.disclaimerTitle}
                        </h3>
                      </div>
                      <p className="text-xs leading-relaxed text-ink-muted">
                        {t.disclaimerP1}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                        {t.disclaimerP2}
                      </p>
                    </div>
                  </section>

                  <footer className="space-y-1 p-4 font-mono text-[11px] text-ink-subtle">
                    <p>
                      {t.infoFooterPrefix}{" "}
                      <a
                        href={`https://rdhgstwn.vercel.app/${lang}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-ink underline"
                      >
                        Ridho Gustiawan
                      </a>{" "}
                      ·{" "}
                      <a
                        href="https://github.com/rdhgstwn/webgis-tnghs-gunung-bunder-II"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-ink underline"
                      >
                        GitHub
                      </a>
                    </p>
                    <p>{t.infoFooterBasemap}</p>
                  </footer>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <>
      {/* Desktop Floating Liquid-Glass Explorer Panel */}
      <AnimatePresence>
        {isDesktopOpen && (
          <motion.aside
            key="desktop-explorer"
            aria-label="Map explorer panel"
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
            className="glass-nav fixed bottom-3.5 left-3.5 top-[72px] z-30 hidden w-[364px] flex-col overflow-hidden rounded-[22px] md:flex xl:w-[376px]"
          >
            {panelBody}
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Mobile Drawer Backdrop + Spring Slide-Over */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div
              key="mobile-scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onCloseMobile}
              className="fixed inset-0 z-30 bg-black/45 backdrop-blur-[2px] md:hidden"
            />
            <motion.aside
              key="mobile-drawer"
              aria-label="Mobile map explorer drawer"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
              className="glass-solid fixed bottom-3 left-3 top-[68px] z-40 flex w-[min(360px,calc(100vw-24px))] flex-col overflow-hidden rounded-[22px] md:hidden"
            >
              {panelBody}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
