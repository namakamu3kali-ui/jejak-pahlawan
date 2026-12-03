import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Sparkles, User } from "lucide-react";
import { getArticles } from "@/lib/db";
import { formatIndonesianDate } from "@/lib/utils";
import AdSlot from "@/components/AdSlot";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Berita Terkini & Cerita Sejarah",
  description:
    "Kumpulan berita kepahlawanan terkini, cerita sejarah long-form, liputan khusus wisata sejarah, dan opini sejarawan Indonesia.",
};

const CATEGORIES = ["ALL", "Cerita Sejarah", "Berita", "Liputan Khusus", "Opini"];

export default async function BeritaPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string }>;
}) {
  const sp = await searchParams;
  const activeCat = sp.kategori || "ALL";
  const articles = getArticles(activeCat);

  return (
    <div className="bg-cream-50">
      {/* Sky-Clay Playful Header */}
      <section className="bg-gradient-to-b from-[#D7EEF8] via-[#EEF8FC] to-cream-50 border-b-2 border-slate-200/80 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-3.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-joy-orangeLight border-2 border-joy-orange text-joy-orangeDark text-xs font-extrabold shadow-sm">
            <Sparkles className="w-3.5 h-3.5" /> Bacaan Seru &amp; Fakta Sejarah
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-navy-900">
            Cerita &amp; Berita <span className="text-joy-orange">Sejarah</span>
          </h1>
          <p className="text-sm sm:text-base text-navy-700 font-semibold max-w-2xl leading-relaxed">
            Kisah perjuangan inspiratif, cerita di balik layar kemerdekaan, dan liputan seru situs
            sejarah Nusantara untuk dibaca bareng keluarga!
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat}
                href={cat === "ALL" ? "/berita" : `/berita?kategori=${encodeURIComponent(cat)}`}
                className={`px-4 py-1.5 text-xs font-extrabold rounded-2xl border-2 border-b-[3px] transition-all ${
                  activeCat === cat
                    ? "bg-joy-orange text-white border-joy-orangeDark"
                    : "bg-white text-navy-700 border-slate-200 hover:border-joy-orange"
                }`}
              >
                {cat === "ALL" ? "Semua Rubrik" : cat}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            {articles.map((article) => (
              <article
                key={article.id}
                className="group bg-white border border-neutral-200/80 rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 hover:border-crimson-800/40 hover:shadow-md transition-all"
              >
                <Link
                  href={`/berita/${article.slug}`}
                  className="sm:col-span-5 aspect-[16/10] sm:aspect-auto overflow-hidden bg-neutral-100 block"
                >
                  <img
                    src={article.coverUrl}
                    alt={article.judul}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>
                <div className="sm:col-span-7 p-6 flex flex-col justify-between space-y-3">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-3 text-xs">
                      <span className="px-3 py-0.5 bg-crimson-100 text-crimson-800 font-bold uppercase tracking-wider rounded-full text-[10px]">
                        {article.kategori}
                      </span>
                      <span className="text-neutral-500 inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {article.waktuBacaMenit} menit baca
                      </span>
                    </div>
                    <Link href={`/berita/${article.slug}`}>
                      <h2 className="font-sans text-xl font-bold text-[#141715] group-hover:text-crimson-800 transition-colors leading-snug">
                        {article.judul}
                      </h2>
                    </Link>
                    <p className="text-sm text-neutral-600 line-clamp-3 leading-relaxed">
                      {article.ringkasan}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" /> {article.penulis} &bull;{" "}
                      {formatIndonesianDate(article.publishedAt)}
                    </span>
                    <Link
                      href={`/berita/${article.slug}`}
                      className="font-bold text-[#141715] group-hover:text-crimson-800"
                    >
                      Baca &rarr;
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <AdSlot variant="sidebar" slotId="NEWS-SIDEBAR-01" />
            <div className="bg-[#111714] text-white p-7 rounded-2xl space-y-3">
              <div className="text-[11px] uppercase tracking-widest text-[#E6C36A] font-bold">
                Kontribusi Tulisan
              </div>
              <h3 className="font-sans text-xl font-bold">
                Punya Riset atau Esai Sejarah Daerah?
              </h3>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Guru, mahasiswa sejarah, dan komunitas pelestari cagar budaya dapat mengirimkan
                naskah populer ke meja redaksi Jejak Pahlawan.
              </p>
              <div className="text-xs font-mono text-[#E6C36A] pt-1">redaksi@jejakpahlawan.id</div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
