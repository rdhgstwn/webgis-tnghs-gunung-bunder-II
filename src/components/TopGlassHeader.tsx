"use client";

import { motion } from "motion/react";
import {
  ArrowLeft,
  Compass,
  Info,
  Layers,
  Moon,
  Mountain,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
} from "lucide-react";
import { DICTIONARY, type Lang } from "@/lib/i18n";
import { useTheme } from "./ThemeProvider";

export type PanelTab = "explore" | "layers" | "info";

interface TopGlassHeaderProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  activeTab: PanelTab;
  onSelectTab: (tab: PanelTab) => void;
  isPanelOpen: boolean;
  onTogglePanel: () => void;
  isMobileDrawerOpen: boolean;
  onToggleMobileDrawer: () => void;
  is3D: boolean;
  onToggle3D: () => void;
  onThemeToggle: () => void;
}

export function TopGlassHeader({
  lang,
  onChangeLang,
  activeTab,
  onSelectTab,
  isPanelOpen,
  onTogglePanel,
  isMobileDrawerOpen,
  onToggleMobileDrawer,
  is3D,
  onToggle3D,
  onThemeToggle,
}: TopGlassHeaderProps) {
  const { theme } = useTheme();
  const t = DICTIONARY[lang];

  const tabs: { id: PanelTab; label: string; icon: typeof Compass }[] = [
    { id: "explore", label: t.tabExplore, icon: Compass },
    { id: "layers", label: t.tabLayers, icon: Layers },
    { id: "info", label: t.tabInfo, icon: Info },
  ];

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-40 px-3 sm:top-3.5 sm:px-3.5">
      <div className="glass-nav pointer-events-auto mx-auto flex w-full items-center justify-between gap-2 rounded-full px-3 py-1.5 sm:px-4">
        {/* Left: Ecosystem Back-Link (rdhgstwn.dev) + Area Title */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
          <a
            href={`https://rdhgstwn.vercel.app/${lang}`}
            target="_blank"
            rel="noopener noreferrer"
            title={t.backPortfolioTitle}
            className="group inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full px-2 py-1 font-mono text-[11.5px] font-medium text-ink transition-colors hover:bg-surface/80"
          >
            <ArrowLeft
              aria-hidden="true"
              className="h-3.5 w-3.5 text-ink-subtle transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:text-ink"
            />
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-live" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-live" />
            </span>
            <span className="hidden sm:inline">{t.portfolioName}</span>
          </a>

          <span
            aria-hidden="true"
            className="hidden h-4 w-px bg-border sm:inline-block"
          />

          <div className="flex min-w-0 items-center gap-2">
            <span className="hidden items-center gap-1 md:inline-flex">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/images/logo-tnghs.png"
                alt="Logo TNGHS"
                className="h-5 w-5 object-contain"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/images/LOGO_UIKA-FT.png"
                alt="Logo Fakultas Teknik UIKA Bogor"
                className="h-5 w-5 object-contain"
              />
            </span>
            <h1 className="truncate font-display text-[14.5px] font-bold tracking-[-0.03em] text-ink sm:text-[15.5px]">
              {t.siteTitle}
            </h1>
          </div>
        </div>

        {/* Desktop Center: 1:1 rdhgstwn.dev Spring Pill Navigation */}
        <nav
          aria-label="Primary map navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = isPanelOpen && activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectTab(tab.id)}
                className={`relative inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[13px] transition-colors ${
                  active
                    ? "font-semibold text-bg"
                    : "font-medium text-ink-muted hover:text-ink"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="webgis-top-nav-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 -z-0 rounded-full bg-ink"
                  />
                )}
                <Icon aria-hidden="true" className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Desktop Right Utilities: 2D/3D Terrain + ID/EN + Theme + Collapse */}
        <div className="hidden shrink-0 items-center gap-1.5 md:flex">
          <button
            type="button"
            onClick={onToggle3D}
            aria-pressed={is3D}
            title={t.toggle3D}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 font-mono text-[11.5px] font-semibold transition-all ${
              is3D
                ? "border-ink bg-ink text-bg"
                : "border-border bg-surface/70 text-ink hover:border-border-strong hover:bg-surface"
            }`}
          >
            <Mountain aria-hidden="true" className="h-3.5 w-3.5" />
            <span>{is3D ? t.mode3DLabel : t.mode2DLabel}</span>
          </button>

          <div
            role="group"
            aria-label={t.languageLabel}
            className="inline-flex items-center rounded-full border border-border bg-surface/70 p-0.5 font-mono text-[11px] font-semibold"
          >
            {(["id", "en"] as const).map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={lang === code}
                onClick={() => onChangeLang(code)}
                className={`inline-flex h-7 w-8 items-center justify-center rounded-full uppercase transition-colors ${
                  lang === code
                    ? "bg-ink text-bg"
                    : "text-ink-subtle hover:text-ink"
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onThemeToggle}
            aria-label={theme === "dark" ? t.toggleThemeLight : t.toggleThemeDark}
            title={theme === "dark" ? t.toggleThemeLight : t.toggleThemeDark}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface/70 text-ink transition-all hover:scale-105 hover:border-border-strong hover:bg-surface"
          >
            {theme === "dark" ? (
              <Sun aria-hidden="true" className="h-4 w-4" />
            ) : (
              <Moon aria-hidden="true" className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onTogglePanel}
            aria-label={isPanelOpen ? t.hideExplorer : t.openExplorer}
            title={isPanelOpen ? t.hideExplorer : t.openExplorer}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface/70 text-ink transition-all hover:border-border-strong hover:bg-surface"
          >
            {isPanelOpen ? (
              <PanelLeftClose aria-hidden="true" className="h-4 w-4" />
            ) : (
              <PanelLeftOpen aria-hidden="true" className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Mobile Right Controls: 3D Pill + Theme + Animated 2-Bar Menu (1:1 SiteHeader.tsx) */}
        <div className="flex shrink-0 items-center gap-1.5 md:hidden">
          <button
            type="button"
            onClick={onToggle3D}
            aria-pressed={is3D}
            aria-label={t.toggle3D}
            className={`inline-flex h-9 items-center gap-1 rounded-full border px-2.5 font-mono text-[11px] font-semibold transition-colors ${
              is3D
                ? "border-ink bg-ink text-bg"
                : "border-border bg-surface/75 text-ink"
            }`}
          >
            <Mountain aria-hidden="true" className="h-3.5 w-3.5" />
            <span>{is3D ? "3D" : "2D"}</span>
          </button>

          <button
            type="button"
            onClick={onThemeToggle}
            aria-label={theme === "dark" ? t.toggleThemeLight : t.toggleThemeDark}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface/75 text-ink transition-colors active:scale-95"
          >
            {theme === "dark" ? (
              <Sun aria-hidden="true" className="h-4 w-4" />
            ) : (
              <Moon aria-hidden="true" className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            aria-expanded={isMobileDrawerOpen}
            aria-label={isMobileDrawerOpen ? t.closeMenu : t.openMenu}
            onClick={onToggleMobileDrawer}
            className={`relative inline-flex h-9 w-9 flex-col items-center justify-center rounded-full border transition-colors active:scale-95 ${
              isMobileDrawerOpen
                ? "border-ink bg-ink text-bg"
                : "border-border bg-surface/75 text-ink"
            }`}
          >
            <motion.span
              aria-hidden="true"
              animate={
                isMobileDrawerOpen ? { rotate: 45, y: 0 } : { rotate: 0, y: -3 }
              }
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              className="absolute h-[1.75px] w-4 rounded-full bg-current"
            />
            <motion.span
              aria-hidden="true"
              animate={
                isMobileDrawerOpen ? { rotate: -45, y: 0 } : { rotate: 0, y: 3 }
              }
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              className="absolute h-[1.75px] w-4 rounded-full bg-current"
            />
          </button>
        </div>
      </div>
    </header>
  );
}
