import Link from "next/link";
import { Gift, Sparkles } from "lucide-react";

interface AdSlotProps {
  variant?: "banner" | "sidebar";
  slotId?: string;
}

export default function AdSlot({ variant = "banner", slotId = "AD-SLOT-01" }: AdSlotProps) {
  if (variant === "sidebar") {
    return (
      <aside
        aria-label="Ruang Iklan Sponsor"
        data-ad-slot={slotId}
        className="rounded-3xl border-2 border-dashed border-joy-yellowDark/50 bg-joy-yellowLight p-5 text-center space-y-3"
      >
        <div className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-navy-700 font-extrabold bg-white px-3 py-1 rounded-full border border-joy-yellow">
          <Sparkles className="w-3 h-3 text-joy-orange" /> Info Seru
        </div>
        <div className="py-5 px-4 bg-white border-2 border-b-4 border-joy-yellow/60 rounded-2xl space-y-2.5">
          <Gift className="w-7 h-7 text-joy-red mx-auto" />
          <p className="font-display font-bold text-navy-900 text-base leading-snug">
            Koleksi Buku &amp; Poster Pahlawan untuk Kamar &amp; Kelas!
          </p>
          <p className="text-xs text-navy-700 leading-relaxed font-semibold">
            Paket E-Book bergambar + Poster Pahlawan keren untuk belajar di rumah maupun sekolah.
          </p>
          <Link
            href="/toko"
            className="btn-3d-yellow px-5 py-2 text-xs mt-1"
          >
            Intip Toko Yuk!
          </Link>
        </div>
      </aside>
    );
  }

  return (
    <div
      aria-label="Banner Iklan Sponsor"
      data-ad-slot={slotId}
      className="w-full rounded-3xl border-2 border-dashed border-joy-orange/45 bg-gradient-to-r from-joy-yellowLight via-cream-100 to-joy-orangeLight px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4"
    >
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-joy-yellow border-2 border-b-4 border-joy-yellowDark flex items-center justify-center text-navy-900 shrink-0">
          <Gift className="w-6 h-6" />
        </div>
        <div>
          <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 bg-white border border-joy-orange/30 text-joy-orangeDark rounded-full mb-1">
            Pojok Rekomendasi &bull; Ruang Sponsor
          </span>
          <p className="font-display font-bold text-base sm:text-lg text-navy-900 leading-snug">
            Lengkapi Koleksi Belajar Sejarah dengan Poster &amp; Buku Seru!
          </p>
          <p className="text-xs sm:text-sm text-navy-700 font-semibold">
            Cocok buat hiasan kamar belajar, ruang kelas, atau hadiah untuk adik dan teman.
          </p>
        </div>
      </div>
      <Link
        href="/toko"
        className="btn-3d-yellow px-5 py-2.5 text-xs sm:text-sm shrink-0"
      >
        Kunjungi Toko Sejarah
      </Link>
    </div>
  );
}
