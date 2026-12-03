"use client";

import { useState } from "react";
import { BookOpen, Lock, Unlock } from "lucide-react";

export interface BookshelfVolume {
  id: number | string;
  title: string;
  subtitle: string;
  badge: string;
  year?: string;
  color: string;
  description: string;
  isExclusive?: boolean;
  actionLabel?: string;
  onSelect?: () => void;
  href?: string;
}

/**
 * Adapted from ThreeUI `bookshelf` (Interactive Editorial 3D Bookshelf).
 * Displays real Digital Archives or History Shop volumes as tactile 3D standing
 * archival spines that pull out smoothly on hover/click with an inspection deck.
 */
export default function ArchiveBookshelf3D({
  heading = "Rak Pustaka 3D Interaktif",
  volumes,
}: {
  heading?: string;
  volumes: BookshelfVolume[];
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const active = volumes[selectedIdx] || volumes[0];

  if (!volumes.length) return null;

  return (
    <div className="bg-[#111714] text-white rounded-2xl border border-white/10 overflow-hidden shadow-xl">
      <div className="px-6 py-4 border-b border-parchment-200/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold-200">
          <BookOpen className="w-4 h-4" /> {heading}
        </div>
        <span className="text-[11px] text-parchment-200/65">
          Klik punggung buku untuk menarik &amp; memeriksa koleksi
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* 3D Tactile Shelf Stage */}
        <div
          className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-end min-h-[290px] relative"
          style={{
            perspective: "1100px",
            background:
              "radial-gradient(circle at 50% 25%, rgba(201,154,66,0.16), transparent 60%), linear-gradient(180deg, #1E1813 0%, #14100D 100%)",
          }}
        >
          <div className="flex items-end justify-center gap-2 sm:gap-3 pt-4 pb-1 overflow-x-auto">
            {volumes.map((vol, idx) => {
              const isSelected = idx === selectedIdx;
              const heights = [210, 228, 198, 220, 205, 224];
              const h = heights[idx % heights.length];

              return (
                <button
                  key={vol.id}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  style={{
                    height: `${h}px`,
                    backgroundColor: vol.color || "#7A1C28",
                    transform: isSelected
                      ? "translateY(-18px) translateZ(36px) rotateY(-12deg) scale(1.04)"
                      : "translateY(0) rotateY(0deg)",
                    transition: "transform 420ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 350ms ease",
                    boxShadow: isSelected
                      ? "0 20px 35px rgba(0,0,0,0.65), inset 2px 0 0 rgba(255,235,190,0.4)"
                      : "0 8px 16px rgba(0,0,0,0.45), inset 2px 0 0 rgba(255,255,255,0.15)",
                  }}
                  className="group relative w-12 sm:w-14 shrink-0 rounded-t-[3px] border border-gold-500/35 flex flex-col items-center justify-between py-3 px-1.5 text-parchment-50 hover:-translate-y-2 focus:outline-none"
                  title={vol.title}
                >
                  {/* Gold Foil Spine Bands */}
                  <span className="w-full h-[2px] bg-gold-500/70 rounded-full" />
                  <span
                    className="font-serif text-[10px] font-bold tracking-wider text-parchment-100/95 overflow-hidden text-ellipsis whitespace-nowrap"
                    style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", maxHeight: "130px" }}
                  >
                    {vol.title}
                  </span>
                  <div className="flex flex-col items-center gap-1">
                    {vol.isExclusive !== undefined &&
                      (vol.isExclusive ? (
                        <Lock className="w-3 h-3 text-gold-200" />
                      ) : (
                        <Unlock className="w-3 h-3 text-emerald-300" />
                      ))}
                    <span className="w-full h-[2px] bg-gold-500/70 rounded-full" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Wooden Shelf Plank */}
          <div className="h-4 w-full rounded-sm bg-gradient-to-b from-[#5E4126] to-[#342213] border-t border-gold-500/30 shadow-inner" />
        </div>

        {/* Active Volume Detail Inspector */}
        {active && (
          <div className="lg:col-span-5 p-6 sm:p-7 bg-[#1B1612] border-t lg:border-t-0 lg:border-l border-parchment-200/10 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest rounded-sm bg-crimson-800 text-parchment-50">
                  {active.badge}
                </span>
                {active.year && (
                  <span className="text-xs font-mono text-gold-200">{active.year}</span>
                )}
              </div>

              <h3 className="font-serif text-xl sm:text-2xl font-bold text-parchment-50 leading-snug">
                {active.title}
              </h3>

              <div className="text-xs text-gold-200/90 font-medium">{active.subtitle}</div>

              <p className="font-editorial text-sm text-parchment-200/80 leading-relaxed">
                {active.description}
              </p>
            </div>

            <div className="pt-3 border-t border-parchment-200/10 flex items-center justify-between">
              <span className="text-[11px] font-mono text-parchment-200/50">
                Koleksi {selectedIdx + 1} / {volumes.length}
              </span>
              {active.onSelect ? (
                <button
                  type="button"
                  onClick={active.onSelect}
                  className="px-4 py-2 bg-gold-600 hover:bg-gold-500 text-ink-900 text-xs font-bold rounded-sm transition-colors"
                >
                  {active.actionLabel || "Buka Koleksi"} &rarr;
                </button>
              ) : active.href ? (
                <a
                  href={active.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-gold-600 hover:bg-gold-500 text-ink-900 text-xs font-bold rounded-sm transition-colors"
                >
                  {active.actionLabel || "Lihat Detail"} &rarr;
                </a>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
