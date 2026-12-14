"use client";

import { ArrowUpRight, Copy, Navigation, Share2, X } from "lucide-react";
import { googleMapsUrl, type PoiItem } from "@/lib/geo";
import { DICTIONARY, formatTemplate, type Lang } from "@/lib/i18n";

interface DetailContentProps {
  item: PoiItem;
  lang: Lang;
  showOverlayClose?: boolean;
  onClose?: () => void;
  onCopy: (text: string, msg: string) => void;
}

export function DetailContent({
  item,
  lang,
  showOverlayClose = false,
  onClose,
  onCopy,
}: DetailContentProps) {
  const t = DICTIONARY[lang];
  const p = item.props;
  const coordStr = `${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}`;
  const gmaps = googleMapsUrl(p.lat, p.lng);

  const dotColor =
    item.type === "wisata"
      ? "bg-[var(--cat-wisata)]"
      : item.type === "penginapan"
        ? "bg-[var(--cat-stay)]"
        : "bg-[var(--cat-trail)]";

  const badgeText =
    item.type === "wisata"
      ? t.kategoriNames[p.kategori || ""] || p.kategori || ""
      : item.type === "penginapan"
        ? t.detailStayBadge
        : formatTemplate(t.detailTrailBadge, {
            jalur: p.jalur || "",
            urutan: p.urutan ?? "",
          });

  const subtitle =
    item.type === "wisata"
      ? t.detailWisataSub
      : item.type === "penginapan"
        ? formatTemplate(t.detailStaySub, { desa: p.desa || "" })
        : p.keterangan || "";

  const shareUrl = () => {
    if (typeof window === "undefined") return `#${item.id}`;
    return `${window.location.origin}${window.location.pathname}#${item.id}`;
  };

  return (
    <div>
      {/* Editorial 16:10 Media Header */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-subtle">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={encodeURI(p.gambar)}
          alt={p.nama}
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-3 py-1 font-mono text-[11px] font-medium text-[#f5f4f0] backdrop-blur-md">
            <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
            <span>{badgeText}</span>
          </span>

          {showOverlayClose && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeDetail}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/65 text-[#f5f4f0] backdrop-blur-md transition-colors hover:bg-black/85"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-4">
        <h2 className="font-display text-xl font-bold leading-tight tracking-[-0.03em] text-ink">
          {p.nama}
        </h2>
        <p className="mt-1 font-mono text-[11.5px] text-ink-subtle">{subtitle}</p>

        {/* Metrics Grid */}
        {item.type === "wisata" && (
          <div className="mt-3.5 grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-border bg-surface px-2.5 py-2">
              <div className="text-[10.5px] text-ink-subtle">{t.metricEntry}</div>
              <div className="mt-0.5 font-mono text-[13px] font-semibold tabular-nums text-ink">
                {p.htm_masuk}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-surface px-2.5 py-2">
              <div className="text-[10.5px] text-ink-subtle">{t.metricMoto}</div>
              <div className="mt-0.5 font-mono text-[13px] font-semibold tabular-nums text-ink">
                {p.htm_motor}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-surface px-2.5 py-2">
              <div className="text-[10.5px] text-ink-subtle">{t.metricCar}</div>
              <div className="mt-0.5 font-mono text-[13px] font-semibold tabular-nums text-ink">
                {p.htm_mobil}
              </div>
            </div>
          </div>
        )}

        {item.type === "penginapan" && (
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-border bg-surface px-3 py-2">
              <div className="text-[10.5px] text-ink-subtle">{t.metricWeekday}</div>
              <div className="mt-0.5 font-mono text-[13px] font-semibold tabular-nums text-ink">
                {p.harga_weekday}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-surface px-3 py-2">
              <div className="text-[10.5px] text-ink-subtle">{t.metricWeekend}</div>
              <div className="mt-0.5 font-mono text-[13px] font-semibold tabular-nums text-ink">
                {p.harga_weekend}
              </div>
            </div>
          </div>
        )}

        {item.type === "titik" && (
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-border bg-surface px-3 py-2">
              <div className="text-[10.5px] text-ink-subtle">{t.metricDist}</div>
              <div className="mt-0.5 font-mono text-[13px] font-semibold tabular-nums text-ink">
                {p.jarak_tempuh || "-"}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-surface px-3 py-2">
              <div className="text-[10.5px] text-ink-subtle">{t.metricTime}</div>
              <div className="mt-0.5 font-mono text-[13px] font-semibold tabular-nums text-ink">
                {p.waktu_tempuh || "-"}
              </div>
            </div>
          </div>
        )}

        {(item.type === "wisata" || item.type === "penginapan") && (
          <p className="mt-2 text-[11.5px] leading-relaxed text-ink-subtle">
            {item.type === "wisata" ? t.priceNoteWisata : t.priceNoteStay}
          </p>
        )}

        {p.deskripsi && (
          <p className="mt-3 text-[13.5px] leading-relaxed text-ink-muted">
            {p.deskripsi}
          </p>
        )}

        {/* Key-Value Metadata */}
        <div className="mt-3.5 space-y-1.5 border-t border-border pt-3 text-xs">
          {item.type === "wisata" && (
            <div className="grid grid-cols-[80px_1fr] gap-2">
              <span className="text-ink-subtle">{t.kvFacilities}</span>
              <span className="font-medium text-ink">{p.fasilitas || "-"}</span>
            </div>
          )}
          {item.type === "penginapan" && (
            <>
              <div className="grid grid-cols-[80px_1fr] gap-2">
                <span className="text-ink-subtle">{t.kvVillage}</span>
                <span className="font-medium text-ink">{p.desa}</span>
              </div>
              <div className="grid grid-cols-[80px_1fr] gap-2">
                <span className="text-ink-subtle">{t.kvAddress}</span>
                <span className="font-medium text-ink">{p.alamat}</span>
              </div>
            </>
          )}
          {item.type === "titik" && (
            <div className="grid grid-cols-[80px_1fr] gap-2">
              <span className="text-ink-subtle">{t.kvTrail}</span>
              <span className="font-medium text-ink">{p.jalur}</span>
            </div>
          )}
          <div className="grid grid-cols-[80px_1fr] gap-2">
            <span className="text-ink-subtle">{t.kvCoords}</span>
            <span className="font-mono font-medium tabular-nums text-ink">
              {coordStr}
            </span>
          </div>
        </div>

        {/* Actions (1:1 Monochrome High-Contrast Pills) */}
        <div className="mt-4 space-y-2">
          <a
            href={gmaps}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-ink px-4 text-xs font-semibold text-bg no-underline transition-all hover:-translate-y-0.5 hover:opacity-90"
          >
            <Navigation aria-hidden="true" className="h-3.5 w-3.5" />
            <span>{t.openGmaps}</span>
            <ArrowUpRight
              aria-hidden="true"
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </a>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onCopy(coordStr, t.copiedCoords)}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-border-strong px-3 text-xs font-semibold text-ink transition-colors hover:border-ink hover:bg-surface"
            >
              <Copy aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{t.copyCoords}</span>
            </button>

            <button
              type="button"
              onClick={() => onCopy(shareUrl(), t.copiedLink)}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-border-strong px-3 text-xs font-semibold text-ink transition-colors hover:border-ink hover:bg-surface"
            >
              <Share2 aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{t.copyLink}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
