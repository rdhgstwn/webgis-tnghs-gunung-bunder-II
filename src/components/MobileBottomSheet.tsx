"use client";

import { AnimatePresence, motion, type PanInfo } from "motion/react";
import type { PoiItem } from "@/lib/geo";
import type { Lang } from "@/lib/i18n";
import { DetailContent } from "./DetailContent";

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface MobileBottomSheetProps {
  item: PoiItem | null;
  lang: Lang;
  onClose: () => void;
  onCopy: (text: string, msg: string) => void;
}

export function MobileBottomSheet({
  item,
  lang,
  onClose,
  onCopy,
}: MobileBottomSheetProps) {
  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.y > 90 || info.velocity.y > 420) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {item && (
        <motion.section
          key={`mobile-sheet-${item.id}`}
          aria-label="Selected location details"
          initial={{ y: "100%", opacity: 0.6 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "100%", opacity: 0.4 }}
          transition={{ duration: 0.32, ease: EASE_OUT_EXPO }}
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0.04, bottom: 0.45 }}
          onDragEnd={handleDragEnd}
          className="glass-solid fixed inset-x-0 bottom-0 z-40 flex max-h-[68dvh] flex-col overflow-hidden rounded-t-[24px] border-b-0 md:hidden"
        >
          {/* Draggable Swipe Handle */}
          <div
            aria-hidden="true"
            className="flex shrink-0 cursor-grab touch-none justify-center py-2.5 active:cursor-grabbing"
          >
            <span className="h-1 w-10 rounded-full bg-border-strong" />
          </div>

          <div className="thin-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <DetailContent
              item={item}
              lang={lang}
              showOverlayClose
              onClose={onClose}
              onCopy={onCopy}
            />
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
