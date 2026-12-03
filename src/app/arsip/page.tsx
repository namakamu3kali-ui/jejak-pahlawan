import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { getArchives } from "@/lib/db";
import ArchiveRepositoryClient from "@/components/ArchiveRepositoryClient";
import AdSlot from "@/components/AdSlot";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Repositori Arsip Digital Hybrid",
  description:
    "Akses Arsip Terbuka (unduh gratis setelah registrasi email) dan Arsip Eksklusif (mode baca di browser dengan watermark otomatis & proteksi unduhan).",
};

export default function ArsipPage() {
  const archives = getArchives();

  return (
    <div className="bg-cream-50">
      <section className="bg-gradient-to-b from-[#D7EEF8] via-[#EEF8FC] to-cream-50 border-b-2 border-slate-200/80 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-3.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-joy-purpleLight border-2 border-joy-purple text-joy-purpleDark text-xs font-extrabold shadow-sm">
            <Sparkles className="w-3.5 h-3.5" /> Arsip &amp; Lembar Kerja Belajar
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-navy-900">
            Arsip Digital &amp; <span className="text-joy-purpleDark">Lembar Kerja</span>
          </h1>
          <p className="text-sm sm:text-base text-navy-700 font-semibold max-w-2xl leading-relaxed">
            Unduh <strong className="text-navy-900">Arsip Terbuka</strong> seperti LKS dan modul
            belajar gratis, atau baca langsung{" "}
            <strong className="text-navy-900">Arsip Eksklusif</strong> yang dilindungi watermark
            otomatis di browser!
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        <ArchiveRepositoryClient archives={archives} />
        <AdSlot variant="banner" slotId="ARCHIVE-BOTTOM-BANNER" />
      </div>
    </div>
  );
}
