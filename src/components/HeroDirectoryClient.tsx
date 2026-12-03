"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Award, MapPin, Quote, Search, Shuffle, X } from "lucide-react";
import type { HeroPublic } from "@/lib/types";

interface Props {
  initialHeroes: HeroPublic[];
  provinces: string[];
}

const ERAS = [
  { value: "ALL", label: "Semua Era Tahun SK" },
  { value: "1959-1969", label: "Era Awal Kemerdekaan (1959–1969)" },
  { value: "1970-1989", label: "Era Orde Baru Awal (1970–1989)" },
  { value: "1990-2009", label: "Era Reformasi (1990–2009)" },
  { value: "2010-2026", label: "Era Kontemporer (2010–2026)" },
];

export default function HeroDirectoryClient({ initialHeroes, provinces }: Props) {
  const [query, setQuery] = useState("");
  const [provinsi, setProvinsi] = useState("ALL");
  const [era, setEra] = useState("ALL");
  const [visibleCount, setVisibleCount] = useState(24);
  const [randomSpotlight, setRandomSpotlight] = useState<HeroPublic | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialHeroes.filter((h) => {
      if (provinsi !== "ALL" && h.provinsi !== provinsi) return false;
      if (era !== "ALL") {
        const y = h.tahunSk ?? 0;
        if (era === "1959-1969" && (y < 1959 || y > 1969)) return false;
        if (era === "1970-1989" && (y < 1970 || y > 1989)) return false;
        if (era === "1990-2009" && (y < 1990 || y > 2009)) return false;
        if (era === "2010-2026" && y < 2010) return false;
      }
      if (q) {
        const hay = `${h.nama} ${h.julukan} ${h.provinsi} ${h.quote} ${h.namaMakam} ${h.noSk}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [initialHeroes, query, provinsi, era]);

  const handleRandom = () => {
    const pool = filtered.length > 0 ? filtered : initialHeroes;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    setRandomSpotlight(picked || null);
  };

  const resetFilters = () => {
    setQuery("");
    setProvinsi("ALL");
    setEra("ALL");
    setVisibleCount(24);
  };

  return (
    <div className="space-y-7">
      {/* Modern Rounded Search & Filter Control Bar */}
      <div className="bg-[#F6F7F5] border border-neutral-200/80 p-4 sm:p-5 rounded-2xl space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(24);
              }}
              placeholder="Cari nama pahlawan, julukan, kutipan, atau makam..."
              className="w-full pl-11 pr-4 py-2.5 text-sm bg-white border border-neutral-200 rounded-full focus:outline-none focus:border-crimson-800"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={provinsi}
              onChange={(e) => {
                setProvinsi(e.target.value);
                setVisibleCount(24);
              }}
              aria-label="Filter Provinsi"
              className="w-full px-4 py-2.5 text-sm bg-white border border-neutral-200 rounded-full focus:outline-none focus:border-crimson-800"
            >
              <option value="ALL">Semua Provinsi ({provinces.length})</option>
              {provinces.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={era}
              onChange={(e) => {
                setEra(e.target.value);
                setVisibleCount(24);
              }}
              aria-label="Filter Era Tahun SK"
              className="w-full px-4 py-2.5 text-sm bg-white border border-neutral-200 rounded-full focus:outline-none focus:border-crimson-800"
            >
              {ERAS.map((e) => (
                <option key={e.value} value={e.value}>
                  {e.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              onClick={handleRandom}
              className="w-full py-2.5 px-4 bg-[#141715] hover:bg-crimson-800 text-white text-sm font-semibold rounded-full inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <Shuffle className="w-4 h-4" />
              Acak Tokoh
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 px-1">
          <span>
            Menampilkan <strong className="text-[#141715]">{Math.min(visibleCount, filtered.length)}</strong> dari{" "}
            <strong className="text-[#141715]">{filtered.length}</strong> pahlawan ditemukan
            {filtered.length !== initialHeroes.length && ` (total ${initialHeroes.length})`}
          </span>
          {(query || provinsi !== "ALL" || era !== "ALL") && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-crimson-800 font-semibold hover:underline"
            >
              Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* Random Hero Spotlight Card */}
      {randomSpotlight && (
        <div className="bg-[#111714] text-white rounded-2xl p-6 sm:p-7 relative shadow-xl">
          <button
            type="button"
            onClick={() => setRandomSpotlight(null)}
            className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
            aria-label="Tutup sorotan acak"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
            <img
              src={randomSpotlight.fotoUrl}
              alt={randomSpotlight.nama}
              className="w-24 h-32 object-cover object-top rounded-xl border border-white/20 shrink-0"
            />
            <div className="space-y-2 flex-1 pr-6">
              <div className="text-[11px] uppercase tracking-wider text-[#E6C36A] font-bold">
                Pilihan Acak &bull; {randomSpotlight.provinsi}
              </div>
              <h2 className="font-sans text-2xl font-bold">{randomSpotlight.nama}</h2>
              {randomSpotlight.quote && (
                <p className="italic text-sm text-neutral-300">
                  &ldquo;{randomSpotlight.quote}&rdquo;
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <Link
                  href={`/pahlawan/${randomSpotlight.slug}`}
                  className="px-5 py-2 bg-[#E6C36A] hover:bg-[#f0d17f] text-[#141715] text-xs font-bold rounded-full transition-colors"
                >
                  Buka Profil Lengkap &rarr;
                </Link>
                <button
                  type="button"
                  onClick={handleRandom}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-full inline-flex items-center gap-1.5"
                >
                  <Shuffle className="w-3.5 h-3.5" /> Acak Lagi
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modern Rounded-2xl Grid Cards */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-[#F6F7F5] border border-neutral-200 rounded-2xl space-y-2">
          <p className="font-bold text-xl text-[#141715]">Tidak ada pahlawan yang cocok</p>
          <p className="text-sm text-neutral-500">Coba ubah kata kunci pencarian atau pilih provinsi lain.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.slice(0, visibleCount).map((hero) => (
            <Link
              key={hero.id}
              href={`/pahlawan/${hero.slug}`}
              className="group bg-white border border-neutral-200/80 rounded-2xl overflow-hidden hover:border-crimson-800/50 hover:shadow-lg transition-all flex flex-col"
            >
              <div className="aspect-[4/4.6] overflow-hidden bg-neutral-100 relative">
                <img
                  src={hero.fotoUrl}
                  alt={hero.nama}
                  loading="lazy"
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span className="text-[10px] font-bold px-2.5 py-1 bg-[#141715]/85 backdrop-blur-sm text-[#E6C36A] rounded-full">
                    #{hero.no}
                  </span>
                  {hero.tahunSk && (
                    <span className="text-[10px] font-bold px-2.5 py-1 bg-white/90 text-[#141715] rounded-full">
                      SK {hero.tahunSk}
                    </span>
                  )}
                </div>
                <span className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-white text-[#141715] flex items-center justify-center shadow-md group-hover:bg-crimson-800 group-hover:text-white transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-crimson-800 truncate">
                    {hero.provinsi}
                  </div>
                  <h3 className="font-bold text-base text-[#141715] group-hover:text-crimson-800 transition-colors leading-snug line-clamp-2">
                    {hero.nama}
                  </h3>
                  {hero.julukan && (
                    <p className="text-xs text-neutral-500 italic line-clamp-1">{hero.julukan}</p>
                  )}
                  {hero.quote && (
                    <p className="text-xs text-neutral-600 line-clamp-2 pt-1 flex gap-1">
                      <Quote className="w-3.5 h-3.5 text-[#C99A42] shrink-0 mt-0.5" />
                      <span>&ldquo;{hero.quote}&rdquo;</span>
                    </p>
                  )}
                </div>

                <div className="pt-2.5 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-500">
                  <span className="inline-flex items-center gap-1 truncate max-w-[75%]">
                    {hero.namaMakam ? (
                      <>
                        <MapPin className="w-3 h-3 text-crimson-800 shrink-0" />
                        <span className="truncate">{hero.namaMakam}</span>
                      </>
                    ) : (
                      <>
                        <Award className="w-3 h-3 text-[#C99A42] shrink-0" />
                        <span className="truncate">{hero.noSk || "Pahlawan Nasional"}</span>
                      </>
                    )}
                  </span>
                  <span className="text-[#141715] font-semibold shrink-0">Profil &rarr;</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Load More Pagination */}
      {visibleCount < filtered.length && (
        <div className="text-center pt-4">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + 24)}
            className="px-7 py-3 bg-[#141715] hover:bg-crimson-800 text-white text-sm font-semibold rounded-full transition-colors shadow-sm"
          >
            Muat Lebih Banyak ({filtered.length - visibleCount} tersisa)
          </button>
        </div>
      )}
    </div>
  );
}
