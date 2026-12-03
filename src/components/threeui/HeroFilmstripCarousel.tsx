"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Quote, Sparkles } from "lucide-react";
import type { HeroPublic } from "@/lib/types";

const CARD_ACCENTS = [
  { frame: "border-joy-red bg-joy-redLight", badge: "bg-joy-red text-white", footer: "bg-joy-red" },
  { frame: "border-joy-blue bg-joy-blueLight", badge: "bg-joy-blue text-white", footer: "bg-joy-blue" },
  { frame: "border-joy-green bg-joy-greenLight", badge: "bg-joy-green text-white", footer: "bg-joy-green" },
  { frame: "border-joy-orange bg-joy-orangeLight", badge: "bg-joy-orange text-white", footer: "bg-joy-orange" },
  { frame: "border-joy-purpleDark bg-joy-purpleLight", badge: "bg-joy-purpleDark text-white", footer: "bg-joy-purpleDark" },
];

/**
 * Playful 3D Collectible Hero Card Deck!
 * Preserves the smooth 3D perspective carousel while upgrading the look
 * into a bright, colorful, kid-friendly collectible card stage.
 */
export default function HeroFilmstripCarousel({ heroes }: { heroes: HeroPublic[] }) {
  const router = useRouter();
  const items = heroes.slice(0, 12);
  const [activeIndex, setActiveIndex] = useState(Math.min(2, Math.max(0, items.length - 1)));
  const dragStartX = useRef<number | null>(null);
  const didDrag = useRef(false);

  if (items.length === 0) return null;

  const prev = () => setActiveIndex((i) => (i - 1 + items.length) % items.length);
  const next = () => setActiveIndex((i) => (i + 1) % items.length);

  const onPointerDown = (e: React.PointerEvent) => {
    dragStartX.current = e.clientX;
    didDrag.current = false;
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(dx) > 15) {
      didDrag.current = true;
    }
    if (dx > 45) prev();
    else if (dx < -45) next();
  };

  const activeHero = items[activeIndex];

  return (
    <div className="space-y-5">
      <div
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") prev();
          if (e.key === "ArrowRight") next();
        }}
        tabIndex={0}
        role="region"
        aria-label="Kartu Koleksi 3D Pahlawan Nasional"
        className="relative w-full h-[430px] sm:h-[470px] overflow-hidden rounded-[2rem] border-2 border-b-[6px] border-joy-blue/40 select-none cursor-grab active:cursor-grabbing outline-none bg-gradient-to-b from-joy-blueLight via-cream-50 to-joy-yellowLight bg-playful-dots"
        style={{ perspective: "1450px" }}
      >
        {/* Top Playful Ribbon */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white border-2 border-b-4 border-joy-yellow text-xs font-extrabold text-navy-900 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-joy-orange" />
          Kartu Koleksi Pahlawan 3D
        </div>

        {/* 3D Collectible Card Deck */}
        <div
          className="absolute inset-0 flex items-center justify-center pt-4"
          style={{ transformStyle: "preserve-3d" }}
        >
          {items.map((hero, index) => {
            let offset = index - activeIndex;
            const half = Math.floor(items.length / 2);
            if (offset > half) offset -= items.length;
            if (offset < -half) offset += items.length;

            const abs = Math.abs(offset);
            const isVisible = abs <= 3;
            const isFocused = offset === 0;
            const translateX = offset * 215;
            const translateZ = -abs * 115;
            const rotateY = offset * -14;
            const scale = isFocused ? 1.07 : Math.max(0.76, 1 - abs * 0.08);
            const opacity = !isVisible ? 0 : isFocused ? 1 : Math.max(0.5, 1 - abs * 0.2);
            const accent = CARD_ACCENTS[index % CARD_ACCENTS.length];

            return (
              <div
                key={hero.id}
                onClick={() => {
                  if (didDrag.current) return;
                  if (isFocused) {
                    router.push(`/pahlawan/${hero.slug}`);
                  } else {
                    setActiveIndex(index);
                  }
                }}
                title={isFocused ? `Klik untuk baca sejarah ${hero.nama}` : `Pilih ${hero.nama}`}
                style={{
                  transform: `translate3d(${translateX}px, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  opacity,
                  zIndex: 15 - abs,
                  transition: "transform 480ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease",
                }}
                className={`group absolute w-[205px] sm:w-[238px] aspect-[0.73] p-2 rounded-3xl border-[3px] border-b-[6px] bg-white shadow-xl cursor-pointer overflow-hidden ${accent.frame}`}
              >
                {/* Hero Portrait */}
                <div className="relative w-full h-[72%] rounded-2xl overflow-hidden bg-slate-100 border-2 border-white">
                  <img
                    src={hero.fotoUrl}
                    alt={hero.nama}
                    draggable={false}
                    className="w-full h-full object-cover object-top transition-all duration-500 group-hover:scale-105"
                    style={{
                      filter: isFocused
                        ? "saturate(1.08) contrast(1.03)"
                        : "saturate(0.85) brightness(0.95)",
                    }}
                  />
                  {isFocused && (
                    <>
                      <span className="absolute top-2 right-2 px-2.5 py-0.5 text-[10px] font-extrabold bg-joy-yellow text-navy-900 rounded-full border border-joy-yellowDark shadow-sm">
                        SK {hero.tahunSk || "-"}
                      </span>
                      <span className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-1 rounded-full bg-navy-900/85 text-white text-[10px] font-extrabold opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
                        Klik untuk Baca Kisahnya &rarr;
                      </span>
                    </>
                  )}
                </div>

                {/* Playful Colored Card Footer */}
                <div
                  className={`mt-2 h-[24%] rounded-2xl ${accent.footer} text-white px-2.5 flex items-center gap-2.5`}
                >
                  <span className="w-8 h-8 rounded-full bg-white text-navy-900 font-display text-xs font-bold grid place-items-center shrink-0 shadow-sm">
                    #{String(hero.no).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-xs font-bold truncate text-white">
                      {hero.nama}
                    </div>
                    <div className="text-[10px] font-bold truncate text-white/90">
                      {hero.provinsi}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Chunky Navigation Buttons */}
        <button
          type="button"
          onClick={prev}
          aria-label="Tokoh sebelumnya"
          className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-2xl bg-white hover:bg-joy-yellow text-navy-900 border-2 border-b-4 border-slate-200 hover:border-joy-yellowDark flex items-center justify-center shadow-md transition-all active:translate-y-0.5 active:border-b-2"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Tokoh berikutnya"
          className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-2xl bg-white hover:bg-joy-yellow text-navy-900 border-2 border-b-4 border-slate-200 hover:border-joy-yellowDark flex items-center justify-center shadow-md transition-all active:translate-y-0.5 active:border-b-2"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Bottom Playful Counter */}
        <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-30 px-4 py-1.5 rounded-full bg-navy-900 text-xs font-extrabold text-white shadow-md">
          Geser atau Klik Kartu &bull; {activeIndex + 1} / {items.length}
        </div>
      </div>

      {/* Focused Hero Quote Bar */}
      {activeHero && (
        <div className="card-playful p-5 sm:p-6 bg-white">
          <div className="space-y-1.5 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full bg-joy-redLight text-joy-redDark">
              {activeHero.provinsi} &bull; {activeHero.julukan || `Pahlawan Nasional #${activeHero.no}`}
            </div>
            <h3 className="font-display text-2xl font-bold text-navy-900">{activeHero.nama}</h3>
            {activeHero.quote && (
              <p className="text-sm sm:text-base font-semibold text-navy-700 flex items-start gap-2 pt-0.5">
                <Quote className="w-5 h-5 text-joy-orange shrink-0 mt-0.5" />
                <span>&ldquo;{activeHero.quote}&rdquo;</span>
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
