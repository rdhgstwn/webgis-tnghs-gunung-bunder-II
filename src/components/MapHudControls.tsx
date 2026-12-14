"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronDown,
  Compass,
  Crosshair,
  Home,
  List,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
} from "lucide-react";
import type { BasemapId, LayerKey } from "@/lib/geo";
import { DICTIONARY, type Lang } from "@/lib/i18n";
import { BASEMAP_LIST, LAYER_META, ZONASI_COLORS, ZONASI_ORDER } from "@/lib/mapStyles";
import type { TelemetryData } from "./MapCanvas3D";
import { LayerSwatch } from "./ExplorerPanel";

interface MapHudControlsProps {
  lang: Lang;
  basemap: BasemapId;
  onSelectBasemap: (id: BasemapId) => void;
  activeLayers: Set<LayerKey>;
  isPanelOpen: boolean;
  telemetry: TelemetryData;
  bearing: number;
  isLocating: boolean;
  isFullscreen: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetNorth: () => void;
  onResetView: () => void;
  onLocate: () => void;
  onToggleFullscreen: () => void;
}

export function MapHudControls({
  lang,
  basemap,
  onSelectBasemap,
  activeLayers,
  isPanelOpen,
  telemetry,
  bearing,
  isLocating,
  isFullscreen,
  onZoomIn,
  onZoomOut,
  onResetNorth,
  onResetView,
  onLocate,
  onToggleFullscreen,
}: MapHudControlsProps) {
  const t = DICTIONARY[lang];
  const [legendOpen, setLegendOpen] = useState(false);
  const [mobileBasemapOpen, setMobileBasemapOpen] = useState(false);

  const activeLayerEntries = Object.values(LAYER_META).filter((m) =>
    activeLayers.has(m.key)
  );

  const currentBasemapObj =
    BASEMAP_LIST.find((b) => b.id === basemap) || BASEMAP_LIST[0];

  return (
    <>
      {/* Top-Right Legend Card (beneath Floating Top Capsule) */}
      <div className="fixed right-3 top-[68px] z-20 flex flex-col items-end gap-2 sm:right-3.5 sm:top-[72px]">
        <div className="glass-nav w-[196px] overflow-hidden rounded-2xl sm:w-[216px]">
          <button
            type="button"
            aria-expanded={legendOpen}
            onClick={() => setLegendOpen((v) => !v)}
            className="flex min-h-9 w-full items-center gap-2 px-3 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface/60"
          >
            <List aria-hidden="true" className="h-3.5 w-3.5 text-ink-muted" />
            <span>{t.legendTitle}</span>
            <ChevronDown
              aria-hidden="true"
              className={`ml-auto h-3.5 w-3.5 text-ink-subtle transition-transform duration-200 ${
                legendOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {legendOpen && (
              <motion.div
                key="legend-body"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden border-t border-border"
              >
                <div className="thin-scroll max-h-[min(320px,calc(100dvh-340px))] space-y-1.5 overflow-y-auto px-3 py-2.5">
                  {activeLayerEntries.length === 0 ? (
                    <p className="text-[11.5px] text-ink-subtle">
                      {t.legendEmpty}
                    </p>
                  ) : (
                    activeLayerEntries.map((meta) =>
                      meta.key === "zonasi" ? (
                        <div key="zonasi" className="space-y-1.5 pt-1">
                          <div className="border-t border-border pt-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-subtle">
                            {t.legendZonasi}
                          </div>
                          {ZONASI_ORDER.map((z) => (
                            <div
                              key={z}
                              className="flex items-center gap-2 text-[11.5px] text-ink-muted"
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
                      ) : (
                        <div
                          key={meta.key}
                          className="flex items-center gap-2 text-[11.5px] text-ink-muted"
                        >
                          <LayerSwatch meta={meta} />
                          <span className="truncate">
                            {String(t[meta.labelKey])}
                          </span>
                        </div>
                      )
                    )
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile Compact Basemap Popover (prevents any bottom clutter on < md) */}
        <div className="relative md:hidden">
          <button
            type="button"
            aria-expanded={mobileBasemapOpen}
            onClick={() => setMobileBasemapOpen((v) => !v)}
            className="glass-nav inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-ink"
          >
            <MapIcon aria-hidden="true" className="h-3.5 w-3.5 text-ink-muted" />
            <span>{String(t[currentBasemapObj.labelKey])}</span>
            <ChevronDown
              aria-hidden="true"
              className={`h-3.5 w-3.5 text-ink-subtle transition-transform ${
                mobileBasemapOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          <AnimatePresence>
            {mobileBasemapOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.96 }}
                transition={{ duration: 0.16 }}
                className="glass-solid absolute right-0 top-[calc(100%+6px)] z-30 flex min-w-[136px] flex-col gap-0.5 rounded-2xl p-1.5"
              >
                {BASEMAP_LIST.map((bm) => {
                  const active = bm.id === basemap;
                  return (
                    <button
                      key={bm.id}
                      type="button"
                      onClick={() => {
                        onSelectBasemap(bm.id);
                        setMobileBasemapOpen(false);
                      }}
                      className={`min-h-9 rounded-xl px-3 text-left text-xs font-semibold transition-colors ${
                        active
                          ? "bg-ink text-bg"
                          : "text-ink-muted hover:bg-surface hover:text-ink"
                      }`}
                    >
                      {String(t[bm.labelKey])}
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Desktop Bottom-Center Floating Liquid-Glass Basemap Dock */}
      <div className="pointer-events-none fixed bottom-3.5 left-0 right-0 z-20 hidden justify-center md:flex">
        <div
          role="group"
          aria-label="Basemap switcher"
          className="glass-nav pointer-events-auto inline-flex items-center gap-0.5 rounded-full p-1"
          style={{
            marginLeft: isPanelOpen ? "180px" : "0px",
            transition: "margin-left 280ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          {BASEMAP_LIST.map((bm) => {
            const active = bm.id === basemap;
            return (
              <button
                key={bm.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectBasemap(bm.id)}
                className={`relative inline-flex min-h-8 items-center rounded-full px-3.5 text-xs font-semibold transition-colors ${
                  active ? "text-bg" : "text-ink-muted hover:text-ink"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="webgis-basemap-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 -z-0 rounded-full bg-ink"
                  />
                )}
                <span className="relative z-10">{String(t[bm.labelKey])}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop Bottom-Left Spatial Telemetry Capsule (Live Coords + 3D Elevation) */}
      <div
        className="glass-nav pointer-events-none fixed bottom-3.5 z-20 hidden items-center gap-2 rounded-full px-3 py-1.5 font-mono text-[11px] tabular-nums text-ink-muted transition-[left] duration-300 md:inline-flex"
        style={{
          left: isPanelOpen ? "392px" : "14px",
        }}
      >
        <span>
          {telemetry.lat.toFixed(5)}, {telemetry.lng.toFixed(5)}
        </span>
        {telemetry.elevation !== null && (
          <>
            <span className="text-border-strong">|</span>
            <span className="font-semibold text-ink">
              {telemetry.elevation} {t.elevUnit}
            </span>
          </>
        )}
      </div>

      {/* Bottom-Right Vertical Liquid-Glass Map Toolbar (clean breathing gap above attribution pill) */}
      <div
        role="toolbar"
        aria-label="Map controls"
        className="fixed bottom-[60px] right-3 z-20 flex flex-col gap-2 sm:right-3.5"
      >
        <div className="glass-nav flex flex-col gap-0.5 rounded-full p-1">
          <button
            type="button"
            onClick={onZoomIn}
            title={t.zoomIn}
            aria-label={t.zoomIn}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-subtle active:scale-95"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onZoomOut}
            title={t.zoomOut}
            aria-label={t.zoomOut}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-subtle active:scale-95"
          >
            <Minus aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <div className="glass-nav flex flex-col gap-0.5 rounded-full p-1">
          <button
            type="button"
            onClick={onResetNorth}
            title={t.resetNorth}
            aria-label={t.resetNorth}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-subtle active:scale-95"
          >
            <Compass
              aria-hidden="true"
              className="h-4 w-4 transition-transform duration-150"
              style={{ transform: `rotate(${-bearing}deg)` }}
            />
          </button>
          <button
            type="button"
            onClick={onResetView}
            title={t.resetView}
            aria-label={t.resetView}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-subtle active:scale-95"
          >
            <Home aria-hidden="true" className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onLocate}
            disabled={isLocating}
            title={t.locateMe}
            aria-label={t.locateMe}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-surface-subtle active:scale-95 disabled:opacity-45 ${
              isLocating ? "text-live" : "text-ink"
            }`}
          >
            <Crosshair aria-hidden="true" className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onToggleFullscreen}
            title={isFullscreen ? t.fullscreenExit : t.fullscreenEnter}
            aria-label={isFullscreen ? t.fullscreenExit : t.fullscreenEnter}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-subtle active:scale-95"
          >
            {isFullscreen ? (
              <Minimize2 aria-hidden="true" className="h-4 w-4" />
            ) : (
              <Maximize2 aria-hidden="true" className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </>
  );
}
