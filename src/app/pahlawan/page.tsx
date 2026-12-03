import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { getPublicHeroes, getPublicProvinces } from "@/lib/db";
import HeroDirectoryClient from "@/components/HeroDirectoryClient";
import AdSlot from "@/components/AdSlot";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Direktori Pahlawan Nasional Indonesia",
  description:
    "Jelajahi daftar lengkap Pahlawan Nasional Republik Indonesia dengan pencarian real-time, filter provinsi, era tahun SK, dan fitur tampilkan acak.",
};

export default function PahlawanDirectoryPage() {
  const { items } = getPublicHeroes();
  const provinces = getPublicProvinces();

  return (
    <div className="bg-cream-50">
      {/* Sky-Clay Playful Header */}
      <section className="bg-gradient-to-b from-[#D7EEF8] via-[#EEF8FC] to-cream-50 border-b-2 border-slate-200/80 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-3.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-joy-yellowLight border-2 border-joy-yellow text-navy-900 text-xs font-extrabold shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-joy-orange" /> Galeri Pahlawan Nusantara
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-navy-900">
            Pahlawan Nasional <span className="text-joy-red">Indonesia</span>
          </h1>
          <p className="text-sm sm:text-base text-navy-700 font-semibold max-w-2xl leading-relaxed">
            Telusuri kisah seru, kutipan inspiratif, serta lokasi wisata edukasi sejarah para
            Pahlawan Nasional dari Sabang sampai Merauke!
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        <HeroDirectoryClient initialHeroes={items} provinces={provinces} />
        <AdSlot variant="banner" slotId="DIRECTORY-BOTTOM-BANNER" />
      </div>
    </div>
  );
}
