import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Compass,
  FolderOpen,
  Gamepad2,
  ShoppingBag,
  Trophy,
} from "lucide-react";
import {
  getArchives,
  getArticles,
  getFeaturedHeroes,
  getOnThisDayHeroes,
  getProducts,
  getPublicHeroes,
} from "@/lib/db";
import { formatIndonesianDate, formatRupiah } from "@/lib/utils";
import HeroFilmstripCarousel from "@/components/threeui/HeroFilmstripCarousel";
import InteractiveIndonesiaMapHero, {
  type MapHeroItem,
} from "@/components/InteractiveIndonesiaMapHero";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const { items: allHeroes } = getPublicHeroes();
  const featuredHeroes = getFeaturedHeroes(12);
  const onThisDay = getOnThisDayHeroes(new Date());
  const otdList =
    onThisDay.exactMatches.length > 0 ? onThisDay.exactMatches : onThisDay.monthMatches;
  const otdLead = otdList[0];
  const articles = getArticles().slice(0, 4);
  const archives = getArchives().slice(0, 3);
  const products = getProducts().slice(0, 3);

  // Group heroes by province for instant zero-lag interactive map clicks
  const heroesByProvince: Record<string, MapHeroItem[]> = {};
  for (const h of allHeroes) {
    const key = (h.provinsi || "").trim().toUpperCase();
    if (!key) continue;
    if (!heroesByProvince[key]) heroesByProvince[key] = [];
    heroesByProvince[key].push({
      id: h.id,
      slug: h.slug,
      nama: h.nama,
      julukan: h.julukan,
      provinsi: h.provinsi,
      tahunSk: h.tahunSk,
      fotoUrl: h.fotoUrl,
      quote: h.quote,
    });
  }

  return (
    <div className="bg-cream-50 text-navy-900 overflow-x-hidden">
      {/* 1. TATAPAN AWAL: INTERACTIVE CLAYMATION INDONESIA MAP HERO */}
      <InteractiveIndonesiaMapHero heroesByProvince={heroesByProvince} />

      {/* 2. PAHLAWAN HARI INI SPOTLIGHT BANNER */}
      {otdLead && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12">
          <div className="rounded-[2rem] bg-white border-[3px] border-b-[7px] border-joy-yellow p-6 sm:p-7 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
            <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
              <div className="relative shrink-0">
                <img
                  src={otdLead.hero.fotoUrl}
                  alt={otdLead.hero.nama}
                  className="w-24 h-28 rounded-2xl object-cover object-top border-[3px] border-joy-blue shadow-md"
                />
                <span className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-joy-red text-white border-2 border-white flex items-center justify-center shadow">
                  <Award className="w-4 h-4" />
                </span>
              </div>
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-joy-yellowLight text-navy-900 text-xs font-extrabold">
                  <Calendar className="w-3.5 h-3.5 text-joy-orange" />
                  Pahlawan Hari Ini &bull; {onThisDay.dateLabel}
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-900">
                  {otdLead.hero.nama}
                </h2>
                <p className="text-sm font-bold text-navy-600">
                  {otdLead.eventType} ({otdLead.dateText}) &bull;{" "}
                  {otdLead.hero.julukan || `Pahlawan Hebat dari ${otdLead.hero.provinsi}`}
                </p>
              </div>
            </div>
            <Link
              href={`/pahlawan/${otdLead.hero.slug}`}
              className="btn-3d-blue px-6 py-3.5 text-sm shrink-0"
            >
              Kenalan sama {otdLead.hero.nama.split(" ")[0]}!
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      )}

      {/* 3. GALERI KARTU KOLEKSI 3D INTERAKTIF */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-6 space-y-6">
        <HeroFilmstripCarousel heroes={featuredHeroes} />
        <div className="flex justify-center pt-1">
          <Link
            href="/pahlawan"
            className="btn-3d-yellow px-7 py-3.5 text-sm sm:text-base"
          >
            <Award className="w-5 h-5" />
            Kenalan dengan Pahlawan Nasional Lainnya
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* 4. PETA PETUALANGAN SERU (ARSIP, CERITA, TOKO) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-joy-purpleLight text-joy-purpleDark text-xs font-extrabold uppercase tracking-wider">
            <Compass className="w-4 h-4" /> Peta Petualangan
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900">
            Mau Eksplorasi Apa Lagi Hari Ini?
          </h2>
          <p className="text-sm sm:text-base text-navy-700 font-semibold">
            Pilih wahana belajarmu sendiri — ada cerita bergambar, lembar kerja gratis, hingga
            poster keren!
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 1: Arsip & LKS */}
          <Link
            href="/arsip"
            className="group rounded-[2rem] bg-joy-purpleLight border-2 border-b-[6px] border-joy-purple p-7 flex flex-col justify-between gap-6 hover:-translate-y-1.5 transition-all"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-joy-purpleDark text-white border-2 border-b-4 border-[#813EC7] flex items-center justify-center">
                  <FolderOpen className="w-7 h-7" />
                </div>
                <span className="px-3 py-1 rounded-full bg-white text-joy-purpleDark text-xs font-extrabold">
                  {archives.length}+ Koleksi
                </span>
              </div>
              <h3 className="font-display text-2xl font-bold text-navy-900">
                Arsip &amp; Lembar Kerja
              </h3>
              <p className="text-sm sm:text-base text-navy-700 font-semibold leading-relaxed">
                Unduh lembar kerja seru (LKS) dan modul belajar gratis untuk tugas sekolah, atau
                baca arsip sejarah langka langsung di sini!
              </p>
            </div>
            <div className="inline-flex items-center gap-2 font-display font-bold text-joy-purpleDark group-hover:translate-x-1 transition-transform">
              Buka Lembar Kerja <ArrowRight className="w-4 h-4" />
            </div>
          </Link>

          {/* Card 2: Cerita & Berita */}
          <Link
            href="/berita"
            className="group rounded-[2rem] bg-joy-orangeLight border-2 border-b-[6px] border-joy-orange p-7 flex flex-col justify-between gap-6 hover:-translate-y-1.5 transition-all"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-joy-orange text-white border-2 border-b-4 border-joy-orangeDark flex items-center justify-center">
                  <BookOpen className="w-7 h-7" />
                </div>
                <span className="px-3 py-1 rounded-full bg-white text-joy-orangeDark text-xs font-extrabold">
                  Bacaan Seru
                </span>
              </div>
              <h3 className="font-display text-2xl font-bold text-navy-900">
                Cerita &amp; Fakta Sejarah
              </h3>
              <p className="text-sm sm:text-base text-navy-700 font-semibold leading-relaxed">
                Baca kisah perjuangan yang seru seperti cerita dongeng nyata, mulai dari pencipta
                lagu perjuangan sampai petualangan kemerdekaan!
              </p>
              {articles[0] && (
                <div className="rounded-2xl bg-white/80 px-3.5 py-2 text-xs font-extrabold text-joy-orangeDark">
                  Terbaru: {articles[0].judul} ({formatIndonesianDate(articles[0].publishedAt)})
                </div>
              )}
            </div>
            <div className="inline-flex items-center gap-2 font-display font-bold text-joy-orangeDark group-hover:translate-x-1 transition-transform">
              Baca Cerita Seru <ArrowRight className="w-4 h-4" />
            </div>
          </Link>

          {/* Card 3: Toko Sejarah */}
          <Link
            href="/toko"
            className="group rounded-[2rem] bg-joy-yellowLight border-2 border-b-[6px] border-joy-yellow p-7 flex flex-col justify-between gap-6 hover:-translate-y-1.5 transition-all"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-joy-yellow text-navy-900 border-2 border-b-4 border-joy-yellowDark flex items-center justify-center">
                  <ShoppingBag className="w-7 h-7" />
                </div>
                {products[0] && (
                  <span className="px-3 py-1 rounded-full bg-white text-navy-900 text-xs font-extrabold">
                    Mulai {formatRupiah(products[0].harga)}
                  </span>
                )}
              </div>
              <h3 className="font-display text-2xl font-bold text-navy-900">
                Toko Buku &amp; Poster
              </h3>
              <p className="text-sm sm:text-base text-navy-700 font-semibold leading-relaxed">
                Temukan E-Book visual pahlawan, poster penuh warna untuk kamar belajar, dan paket
                modul Kurikulum Merdeka untuk guru &amp; orang tua!
              </p>
            </div>
            <div className="inline-flex items-center gap-2 font-display font-bold text-navy-900 group-hover:translate-x-1 transition-transform">
              Lihat Koleksi Toko <ArrowRight className="w-4 h-4" />
            </div>
          </Link>
        </div>
      </section>

      {/* 5. VIBRANT PLAYFUL BOTTOM CTA BANNER */}
      <section className="bg-joy-green text-white relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-10 -bottom-10 w-56 h-56 rounded-full bg-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 w-64 h-64 rounded-full bg-joy-yellow/25"
        />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-20 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 text-white text-xs sm:text-sm font-extrabold">
            <Trophy className="w-4 h-4 text-joy-yellow" />
            Siap Jadi Juara Sejarah Indonesia?
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-bold leading-tight">
            Yuk, Tes Pengetahuanmu di Kuis Tebak Pahlawan!
          </h2>
          <p className="text-base sm:text-lg text-white/95 max-w-xl mx-auto leading-relaxed font-semibold">
            Gratis, seru, dan bisa dimainkan berkali-kali bareng keluarga atau teman sekelas!
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href="/kuis"
              className="btn-3d-yellow px-8 py-4 text-base sm:text-lg"
            >
              <Gamepad2 className="w-5 h-5" />
              Mulai Kuis Sekarang!
            </Link>
            <Link
              href="/pahlawan"
              className="btn-3d-white px-7 py-4 text-base sm:text-lg"
            >
              Jelajahi Semua Pahlawan
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
