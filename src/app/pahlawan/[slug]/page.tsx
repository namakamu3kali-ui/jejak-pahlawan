import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Award, Calendar, ExternalLink, MapPin, Shield } from "lucide-react";
import { getPublicHeroBySlug, getPublicHeroes } from "@/lib/db";
import { buildHeroBiographyFallback, isRichHtml, sanitizeRichHtml } from "@/lib/utils";
import HeroProfileTools from "@/components/HeroProfileTools";
import AdSlot from "@/components/AdSlot";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const hero = getPublicHeroBySlug(slug);
  if (!hero) return { title: "Pahlawan Tidak Ditemukan" };
  return {
    title: `${hero.nama} — Profil Pahlawan Nasional`,
    description: hero.quote
      ? `${hero.nama} (${hero.provinsi}): "${hero.quote}" — Biodata, No SK ${hero.noSk}, lokasi makam, dan sitasi ilmiah.`
      : `Biodata lengkap, No SK ${hero.noSk}, riwayat perjuangan, dan lokasi makam Pahlawan Nasional ${hero.nama} dari ${hero.provinsi}.`,
  };
}

export default async function HeroDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const hero = getPublicHeroBySlug(slug);
  if (!hero) notFound();

  const biographyText = hero.biografi.trim()
    ? hero.biografi
    : buildHeroBiographyFallback(hero);

  const sameProvince = getPublicHeroes({ provinsi: hero.provinsi, limit: 4 }).items.filter(
    (h) => h.id !== hero.id
  );

  const mapsUrl =
    hero.tautanMaps ||
    (hero.namaMakam && hero.namaMakam.toLowerCase() !== "tidak diketahui"
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${hero.namaMakam} ${hero.alamatMakam}`
        )}`
      : "");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: hero.nama,
    description: hero.julukan || `Pahlawan Nasional Republik Indonesia dari ${hero.provinsi}`,
    birthDate: hero.tanggalLahir || undefined,
    deathDate: hero.tanggalWafat || undefined,
  };

  return (
    <div className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Sky-Clay Breadcrumb Strip */}
      <div className="bg-gradient-to-r from-[#D7EEF8] via-[#EEF8FC] to-joy-yellowLight border-b-2 border-slate-200/80 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
          <Link
            href="/pahlawan"
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border-2 border-slate-200 text-xs font-extrabold text-navy-900 hover:border-joy-blue hover:text-joy-blueDark transition-colors shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Pahlawan Nasional
          </Link>
          <span className="px-3.5 py-1 rounded-full bg-joy-yellowLight border-2 border-joy-yellow text-xs text-navy-900 font-extrabold">
            Pahlawan Nasional #{hero.no}
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Profile Column */}
          <div className="lg:col-span-8 space-y-7">
            {/* Hero Profile Card */}
            <div className="bg-[#F6F7F5] border border-neutral-200/80 p-6 sm:p-8 rounded-2xl grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
              <div className="sm:col-span-5">
                <div className="aspect-[4/5] bg-white border border-neutral-200 p-2 rounded-2xl shadow-sm overflow-hidden">
                  <img
                    src={hero.fotoUrl}
                    alt={hero.nama}
                    className="w-full h-full object-cover object-top rounded-xl"
                  />
                </div>
              </div>

              <div className="sm:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 bg-crimson-800 text-white text-[11px] font-bold uppercase tracking-wider rounded-full">
                    {hero.provinsi}
                  </span>
                  {hero.tahunSk && (
                    <span className="px-3 py-1 bg-[#E6C36A] text-[#141715] text-[11px] font-bold uppercase tracking-wider rounded-full">
                      SK Tahun {hero.tahunSk}
                    </span>
                  )}
                </div>

                <h1 className="font-sans text-3xl sm:text-4xl font-bold text-[#141715] tracking-tight leading-tight">
                  {hero.nama}
                </h1>

                {hero.julukan && (
                  <p className="italic text-base text-crimson-800 font-medium">
                    &ldquo;{hero.julukan}&rdquo;
                  </p>
                )}

                {/* Biodata List */}
                <dl className="grid grid-cols-1 gap-2.5 pt-4 border-t border-neutral-200 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-neutral-500 shrink-0">Lahir</dt>
                    <dd className="font-semibold text-[#141715] text-right">
                      {[hero.tempatLahir, hero.tanggalLahir].filter(Boolean).join(", ") || "Dalam kurasi arsip"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-neutral-500 shrink-0">Wafat</dt>
                    <dd className="font-semibold text-[#141715] text-right">
                      {[hero.tempatWafat, hero.tanggalWafat].filter(Boolean).join(", ") || "Dalam kurasi arsip"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-neutral-500 shrink-0">No. SK Presiden</dt>
                    <dd className="font-semibold text-[#141715] text-right">{hero.noSk || "-"}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-neutral-500 shrink-0">Tanggal SK</dt>
                    <dd className="font-semibold text-[#141715] text-right">{hero.tanggalSk || "-"}</dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Interactive Quote Card & Citation Widget */}
            <HeroProfileTools hero={hero} />

            {/* Riwayat Perjuangan */}
            <article className="bg-white border border-neutral-200/80 p-6 sm:p-8 rounded-2xl space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-crimson-800">
                <Award className="w-4 h-4" /> Riwayat Perjuangan &amp; Keteladanan
              </div>
              <h2 className="font-sans text-2xl font-bold text-[#141715]">
                Jejak Pengabdian {hero.nama}
              </h2>
              {isRichHtml(biographyText) ? (
                <div
                  className="text-neutral-700 leading-relaxed text-base prose-rich"
                  dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(biographyText) }}
                />
              ) : (
                <div className="text-neutral-700 leading-relaxed space-y-4 text-base">
                  {biographyText.split("\n\n").map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>
              )}
            </article>

            {/* Lokasi Makam — Public Heritage Tourism Info ONLY */}
            <section className="bg-[#F6F7F5] border border-neutral-200/80 p-6 sm:p-8 rounded-2xl space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-crimson-800 font-bold">
                  <MapPin className="w-4 h-4" /> Situs Wisata Ziarah Sejarah
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] text-neutral-500 bg-white px-3 py-1 rounded-full border border-neutral-200">
                  <Shield className="w-3.5 h-3.5 text-emerald-700" /> Data Publik Terkurasi
                </span>
              </div>
              <h2 className="font-sans text-2xl font-bold text-[#141715]">Lokasi Makam</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="bg-white p-4 rounded-xl border border-neutral-200/80">
                  <div className="text-xs uppercase tracking-wider text-neutral-400 mb-1">Nama Makam</div>
                  <div className="font-semibold text-[#141715]">
                    {hero.namaMakam || "Belum tercatat dalam basis data publik"}
                  </div>
                </div>
                <div className="bg-white p-4 rounded-xl border border-neutral-200/80">
                  <div className="text-xs uppercase tracking-wider text-neutral-400 mb-1">Alamat / Wilayah</div>
                  <div className="font-semibold text-[#141715]">
                    {hero.alamatMakam || hero.provinsi || "-"}
                  </div>
                </div>
              </div>
              {mapsUrl && (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#141715] text-white text-xs font-bold rounded-full hover:bg-crimson-800 transition-colors"
                >
                  Buka Rute di Google Maps <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </section>
          </div>

          {/* Right Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <AdSlot variant="sidebar" slotId="HERO-DETAIL-SIDEBAR" />

            <div className="bg-[#F6F7F5] border border-neutral-200/80 p-6 rounded-2xl space-y-3">
              <h3 className="font-bold text-base text-[#141715] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-crimson-800" /> Ringkasan Arsip
              </h3>
              <ul className="text-xs text-neutral-700 space-y-2">
                <li>&bull; Nomor Urut Nasional: <strong>#{hero.no}</strong></li>
                <li>&bull; Provinsi Asal: <strong>{hero.provinsi}</strong></li>
                <li>&bull; Tahun Penganugerahan: <strong>{hero.tahunSk || "-"}</strong></li>
                <li>&bull; Status Foto: <strong>{hero.hasPhoto ? "Potret Arsip Tersedia" : "Dalam Kurasi"}</strong></li>
              </ul>
            </div>

            {sameProvince.length > 0 && (
              <div className="bg-white border border-neutral-200/80 p-6 rounded-2xl space-y-4">
                <h3 className="font-bold text-base text-[#141715]">
                  Pahlawan Lain dari {hero.provinsi}
                </h3>
                <div className="space-y-3">
                  {sameProvince.slice(0, 3).map((rel) => (
                    <Link
                      key={rel.id}
                      href={`/pahlawan/${rel.slug}`}
                      className="group flex items-center gap-3 pb-3 border-b border-neutral-100 last:border-b-0 last:pb-0"
                    >
                      <img
                        src={rel.fotoUrl}
                        alt={rel.nama}
                        className="w-12 h-14 object-cover object-top rounded-xl shrink-0 bg-neutral-100"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-[#141715] group-hover:text-crimson-800 truncate">
                          {rel.nama}
                        </div>
                        <div className="text-[11px] text-neutral-500">SK {rel.tahunSk || "-"}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
