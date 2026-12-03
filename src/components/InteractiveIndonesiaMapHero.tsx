"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  ChevronDown,
  MapPin,
  Quote,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

export interface MapHeroItem {
  id: number;
  slug: string;
  nama: string;
  julukan: string;
  provinsi: string;
  tahunSk: number | null;
  fotoUrl: string;
  quote: string;
}

interface ProvincePin {
  key: string; // matches uppercase DB provinsi
  label: string;
  region: "Sumatra" | "Jawa" | "Kalimantan" | "Sulawesi" | "Bali & Nusa" | "Maluku & Papua";
  x: number; // percentage 0..100 on 16:9 clay map
  y: number; // percentage 0..100 on 16:9 clay map
}

const REGION_STYLES: Record<
  ProvincePin["region"],
  {
    pinBg: string;
    pinRing: string;
    badgeBg: string;
    pillActive: string;
    pillIdle: string;
  }
> = {
  Sumatra: {
    pinBg: "bg-joy-red border-white",
    pinRing: "bg-joy-red/40",
    badgeBg: "bg-joy-red text-white",
    pillActive: "bg-joy-red text-white border-joy-redDark",
    pillIdle: "bg-joy-redLight text-joy-redDark border-joy-red/30 hover:border-joy-red",
  },
  Jawa: {
    pinBg: "bg-joy-orange border-white",
    pinRing: "bg-joy-orange/40",
    badgeBg: "bg-joy-orange text-white",
    pillActive: "bg-joy-orange text-white border-joy-orangeDark",
    pillIdle: "bg-joy-orangeLight text-joy-orangeDark border-joy-orange/30 hover:border-joy-orange",
  },
  Kalimantan: {
    pinBg: "bg-joy-green border-white",
    pinRing: "bg-joy-green/40",
    badgeBg: "bg-joy-green text-white",
    pillActive: "bg-joy-green text-white border-joy-greenDark",
    pillIdle: "bg-joy-greenLight text-joy-greenDark border-joy-green/30 hover:border-joy-green",
  },
  Sulawesi: {
    pinBg: "bg-joy-purpleDark border-white",
    pinRing: "bg-joy-purple/50",
    badgeBg: "bg-joy-purpleDark text-white",
    pillActive: "bg-joy-purpleDark text-white border-[#813EC7]",
    pillIdle: "bg-joy-purpleLight text-joy-purpleDark border-joy-purple/40 hover:border-joy-purpleDark",
  },
  "Bali & Nusa": {
    pinBg: "bg-joy-yellow border-navy-900",
    pinRing: "bg-joy-yellow/50",
    badgeBg: "bg-joy-yellow text-navy-900",
    pillActive: "bg-joy-yellow text-navy-900 border-joy-yellowDark",
    pillIdle: "bg-joy-yellowLight text-navy-900 border-joy-yellow/50 hover:border-joy-yellowDark",
  },
  "Maluku & Papua": {
    pinBg: "bg-joy-blue border-white",
    pinRing: "bg-joy-blue/40",
    badgeBg: "bg-joy-blue text-white",
    pillActive: "bg-joy-blue text-white border-joy-blueDark",
    pillIdle: "bg-joy-blueLight text-joy-blueDark border-joy-blue/30 hover:border-joy-blue",
  },
};

/**
 * Coordinates calibrated to the 16:9 claymation Indonesia map (`/videos/peta-indonesia-clay.mp4`)
 */
const PROVINCE_PINS: ProvincePin[] = [
  // Sumatra
  { key: "ACEH", label: "Aceh", region: "Sumatra", x: 9.5, y: 31.0 },
  { key: "SUMATERA UTARA", label: "Sumatera Utara", region: "Sumatra", x: 13.5, y: 39.0 },
  { key: "RIAU", label: "Riau", region: "Sumatra", x: 18.2, y: 44.5 },
  { key: "KEPULAUAN RIAU", label: "Kep. Riau", region: "Sumatra", x: 24.5, y: 41.5 },
  { key: "SUMATERA BARAT", label: "Sumatera Barat", region: "Sumatra", x: 15.8, y: 49.5 },
  { key: "JAMBI", label: "Jambi", region: "Sumatra", x: 20.4, y: 52.0 },
  { key: "BENGKULU", label: "Bengkulu", region: "Sumatra", x: 18.5, y: 58.0 },
  { key: "SUMATERA SELATAN", label: "Sumatera Selatan", region: "Sumatra", x: 23.0, y: 57.0 },
  { key: "KEPULAUAN BANGKA BELITUNG", label: "Bangka Belitung", region: "Sumatra", x: 27.3, y: 53.5 },
  { key: "LAMPUNG", label: "Lampung", region: "Sumatra", x: 25.0, y: 63.0 },

  // Jawa
  { key: "BANTEN", label: "Banten", region: "Jawa", x: 27.8, y: 69.5 },
  { key: "DKI JAKARTA", label: "DKI Jakarta", region: "Jawa", x: 30.8, y: 68.5 },
  { key: "JAWA BARAT", label: "Jawa Barat", region: "Jawa", x: 33.8, y: 71.5 },
  { key: "JAWA TENGAH", label: "Jawa Tengah", region: "Jawa", x: 38.6, y: 71.0 },
  { key: "DAERAH ISTIMEWA YOGYAKARTA", label: "DI Yogyakarta", region: "Jawa", x: 39.0, y: 75.5 },
  { key: "JAWA TIMUR", label: "Jawa Timur", region: "Jawa", x: 44.5, y: 72.5 },

  // Bali & Nusa Tenggara
  { key: "BALI", label: "Bali", region: "Bali & Nusa", x: 49.5, y: 74.0 },
  { key: "NUSA TENGGARA BARAT", label: "Nusa Tenggara Barat", region: "Bali & Nusa", x: 55.2, y: 74.5 },
  { key: "NUSA TENGGARA TIMUR", label: "Nusa Tenggara Timur", region: "Bali & Nusa", x: 63.0, y: 75.5 },

  // Kalimantan
  { key: "KALIMANTAN BARAT", label: "Kalimantan Barat", region: "Kalimantan", x: 36.2, y: 47.0 },
  { key: "KALIMANTAN TENGAH", label: "Kalimantan Tengah", region: "Kalimantan", x: 41.2, y: 52.0 },
  { key: "KALIMANTAN SELATAN", label: "Kalimantan Selatan", region: "Kalimantan", x: 45.2, y: 56.0 },
  { key: "KALIMANTAN TIMUR", label: "Kalimantan Timur", region: "Kalimantan", x: 47.5, y: 44.5 },

  // Sulawesi
  { key: "SULAWESI UTARA", label: "Sulawesi Utara", region: "Sulawesi", x: 61.5, y: 45.0 },
  { key: "GORONTALO", label: "Gorontalo", region: "Sulawesi", x: 58.2, y: 47.5 },
  { key: "SULAWESI TENGAH", label: "Sulawesi Tengah", region: "Sulawesi", x: 56.2, y: 52.5 },
  { key: "SULAWESI BARAT", label: "Sulawesi Barat", region: "Sulawesi", x: 53.0, y: 56.5 },
  { key: "SULAWESI SELATAN", label: "Sulawesi Selatan", region: "Sulawesi", x: 55.5, y: 61.5 },
  { key: "SULAWESI TENGGARA", label: "Sulawesi Tenggara", region: "Sulawesi", x: 60.5, y: 59.5 },

  // Maluku & Papua
  { key: "MALUKU UTARA", label: "Maluku Utara", region: "Maluku & Papua", x: 68.2, y: 46.5 },
  { key: "MALUKU", label: "Maluku", region: "Maluku & Papua", x: 70.0, y: 57.0 },
  { key: "PAPUA BARAT", label: "Papua Barat", region: "Maluku & Papua", x: 77.5, y: 53.0 },
  { key: "PAPUA", label: "Papua", region: "Maluku & Papua", x: 86.2, y: 57.5 },
];

const REGIONS: Array<"Semua" | ProvincePin["region"]> = [
  "Semua",
  "Sumatra",
  "Jawa",
  "Kalimantan",
  "Sulawesi",
  "Bali & Nusa",
  "Maluku & Papua",
];

export default function InteractiveIndonesiaMapHero({
  heroesByProvince,
}: {
  heroesByProvince: Record<string, MapHeroItem[]>;
}) {
  const [selectedProvince, setSelectedProvince] = useState<ProvincePin | null>(null);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [activeRegion, setActiveRegion] = useState<"Semua" | ProvincePin["region"]>("Semua");
  const [showProvinceList, setShowProvinceList] = useState(false);
  const [heroSearch, setHeroSearch] = useState("");
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const toggleSound = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
      if (!nextMuted) {
        videoRef.current.play().catch(() => {});
      }
    }
  };

  const visiblePins = useMemo(() => {
    if (activeRegion === "Semua") return PROVINCE_PINS;
    return PROVINCE_PINS.filter((p) => p.region === activeRegion);
  }, [activeRegion]);

  const selectedHeroes = useMemo(() => {
    if (!selectedProvince) return [];
    const list = heroesByProvince[selectedProvince.key] || [];
    if (!heroSearch.trim()) return list;
    const q = heroSearch.trim().toLowerCase();
    return list.filter(
      (h) =>
        h.nama.toLowerCase().includes(q) ||
        h.julukan.toLowerCase().includes(q) ||
        h.quote.toLowerCase().includes(q)
    );
  }, [selectedProvince, heroesByProvince, heroSearch]);

  const handleSelectProvince = (pin: ProvincePin) => {
    setSelectedProvince(pin);
    setHeroSearch("");
  };

  return (
    <section className="relative bg-gradient-to-b from-[#D7EEF8] via-[#EEF8FC] to-cream-50 border-b-2 border-slate-200/80 pt-5 pb-12 sm:pt-7 sm:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
        {/* Top Cheerful Intro Bar */}
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-joy-yellowLight border-2 border-joy-yellow text-navy-900 text-xs font-extrabold shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-joy-orange" />
            Peta Interaktif Pahlawan Nusantara
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-tight text-navy-900">
            Klik Provinsi di Peta,{" "}
            <span className="text-joy-red">Temukan Pahlawan Nasionalnya!</span>
          </h1>
        </div>

        {/* INTERACTIVE CLAYMATION INDONESIA MAP STAGE */}
        <div className="relative w-full aspect-[16/9] rounded-[2rem] overflow-hidden border-[4px] border-b-[8px] border-white shadow-2xl bg-[#CBE6F2] select-none">
          {/* Animated Clay Map Video Background */}
          <video
            ref={videoRef}
            src="/videos/peta-indonesia-clay.mp4"
            autoPlay
            loop
            muted={muted}
            playsInline
            className="w-full h-full object-cover"
          />

          {/* Top-Left Instruction Pill */}
          <div className="absolute top-3 left-3 sm:top-5 sm:left-5 z-20 flex items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/92 backdrop-blur-md border-2 border-b-4 border-joy-blue/40 text-xs sm:text-sm font-extrabold text-navy-900 shadow-md">
              <MapPin className="w-4 h-4 text-joy-red animate-bounce" />
              <span className="hidden sm:inline">
                Sentuh / klik titik warna di peta ({PROVINCE_PINS.length} Provinsi)
              </span>
              <span className="sm:hidden">Klik titik provinsi di peta!</span>
            </div>
          </div>

          {/* Top-Right Sound Toggle */}
          <button
            type="button"
            onClick={toggleSound}
            title={muted ? "Nyalakan suara peta" : "Matikan suara peta"}
            className="absolute top-3 right-3 sm:top-5 sm:right-5 z-20 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white/92 hover:bg-joy-yellow backdrop-blur-md border-2 border-b-4 border-slate-200 hover:border-joy-yellowDark text-xs font-extrabold text-navy-900 shadow-md transition-all active:translate-y-0.5 active:border-b-2"
          >
            {muted ? <VolumeX className="w-4 h-4 text-navy-500" /> : <Volume2 className="w-4 h-4 text-joy-greenDark" />}
            <span className="hidden sm:inline">{muted ? "Suara Mati" : "Suara Aktif"}</span>
          </button>

          {/* CLICKABLE PROVINCE PINS OVERLAY */}
          <div className="absolute inset-0 z-10">
            {visiblePins.map((pin) => {
              const count = (heroesByProvince[pin.key] || []).length;
              const style = REGION_STYLES[pin.region];
              const isHovered = hoveredKey === pin.key;
              const isSelected = selectedProvince?.key === pin.key;

              return (
                <button
                  key={pin.key}
                  type="button"
                  onClick={() => handleSelectProvince(pin)}
                  onMouseEnter={() => setHoveredKey(pin.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  onFocus={() => setHoveredKey(pin.key)}
                  onBlur={() => setHoveredKey(null)}
                  style={{
                    left: `${pin.x}%`,
                    top: `${pin.y}%`,
                    zIndex: isHovered || isSelected ? 40 : 20,
                  }}
                  aria-label={`${pin.label} (${count} Pahlawan Nasional)`}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group focus:outline-none"
                >
                  {/* Soft pulsing ring */}
                  <span
                    className={`absolute inset-0 -m-1.5 rounded-full animate-ping opacity-60 ${style.pinRing}`}
                    style={{ animationDuration: "2.6s" }}
                  />

                  {/* Main tactile pin dot */}
                  <span
                    className={`relative flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 rounded-full border-2 shadow-md transition-transform duration-150 ${
                      style.pinBg
                    } ${
                      isHovered || isSelected
                        ? "scale-125 ring-4 ring-white/80"
                        : "group-hover:scale-125"
                    }`}
                  >
                    <span className="text-[8px] sm:text-[9px] font-black leading-none text-white drop-shadow-sm">
                      {count}
                    </span>
                  </span>

                  {/* Hover / Focus Tooltip */}
                  {(isHovered || isSelected) && (
                    <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 whitespace-nowrap px-3 py-1.5 rounded-2xl bg-navy-900 text-white text-xs font-extrabold shadow-xl border-2 border-white flex items-center gap-1.5">
                      <span>{pin.label}</span>
                      <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${style.badgeBg}`}>
                        {count} Pahlawan
                      </span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* COLLAPSIBLE QUICK PROVINCE PICKER BAR (Rapi & tersembunyi default) */}
        <div className="card-playful bg-white overflow-hidden">
          <button
            type="button"
            onClick={() => setShowProvinceList((prev) => !prev)}
            className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-cream-50 transition-colors"
            aria-expanded={showProvinceList}
          >
            <span className="text-xs sm:text-sm font-extrabold text-navy-900 flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-joy-redLight text-joy-red flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </span>
              <span>
                Mau cari lewat daftar teks?{" "}
                <span className="text-navy-500 font-bold hidden sm:inline">
                  ({PROVINCE_PINS.length} Provinsi Indonesia)
                </span>
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-joy-blueLight text-joy-blueDark border-2 border-b-[3px] border-joy-blue/40 text-xs font-extrabold shrink-0">
              {showProvinceList ? "Sembunyikan" : "Lihat Semua Provinsi"}
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  showProvinceList ? "rotate-180" : ""
                }`}
              />
            </span>
          </button>

          {showProvinceList && (
            <div className="px-5 pb-5 pt-3 border-t-2 border-slate-100 space-y-3.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {REGIONS.map((region) => {
                  const active = activeRegion === region;
                  return (
                    <button
                      key={region}
                      type="button"
                      onClick={() => setActiveRegion(region)}
                      className={`px-3 py-1 rounded-full text-xs font-extrabold border-2 transition-all ${
                        active
                          ? "bg-navy-900 text-white border-navy-900"
                          : "bg-cream-50 text-navy-700 border-slate-200 hover:border-navy-500"
                      }`}
                    >
                      {region}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-2">
                {visiblePins.map((pin) => {
                  const count = (heroesByProvince[pin.key] || []).length;
                  const style = REGION_STYLES[pin.region];
                  const isSelected = selectedProvince?.key === pin.key;
                  return (
                    <button
                      key={pin.key}
                      type="button"
                      onClick={() => handleSelectProvince(pin)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-extrabold border-2 border-b-[3px] transition-all active:translate-y-0.5 ${
                        isSelected ? style.pillActive : style.pillIdle
                      }`}
                    >
                      <span>{pin.label}</span>
                      <span className="px-1.5 py-0.5 rounded-full bg-white/80 text-navy-900 text-[10px] font-black">
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* PLAYFUL PROVINCE HEROES MODAL */}
      {selectedProvince && (
        <div
          className="fixed inset-0 z-50 bg-navy-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setSelectedProvince(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[88vh] rounded-[2rem] bg-cream-50 border-[3px] border-b-[8px] border-white shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-joy-blue via-[#33BCFF] to-joy-blueDark text-white px-6 py-5 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/20 text-xs font-extrabold">
                  <MapPin className="w-3.5 h-3.5 text-joy-yellow" />
                  Wilayah {selectedProvince.region}
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                  Pahlawan Nasional dari {selectedProvince.label}
                </h2>
                <p className="text-xs sm:text-sm font-bold text-sky-100">
                  Ditemukan {(heroesByProvince[selectedProvince.key] || []).length} pahlawan
                  hebat! Klik kartu untuk baca kisah lengkapnya.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProvince(null)}
                aria-label="Tutup jendela provinsi"
                className="w-11 h-11 rounded-2xl bg-white text-navy-900 border-2 border-b-4 border-slate-200 hover:bg-joy-yellow hover:border-joy-yellowDark flex items-center justify-center shrink-0 transition-all active:translate-y-0.5 active:border-b-2"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search bar inside modal if many heroes */}
            {(heroesByProvince[selectedProvince.key] || []).length > 4 && (
              <div className="px-6 pt-4 pb-2 bg-white border-b border-slate-200">
                <div className="relative">
                  <Search className="w-4 h-4 text-navy-500 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder={`Cari nama pahlawan di ${selectedProvince.label}...`}
                    className="w-full pl-11 pr-4 py-2.5 rounded-2xl border-2 border-slate-200 focus:border-joy-blue outline-none text-sm font-bold text-navy-900 bg-cream-50"
                  />
                </div>
              </div>
            )}

            {/* Scrollable Heroes Grid */}
            <div className="p-5 sm:p-6 overflow-y-auto flex-1">
              {selectedHeroes.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <p className="font-display text-xl font-bold text-navy-900">
                    Tidak ada pahlawan yang cocok dengan pencarianmu.
                  </p>
                  <button
                    type="button"
                    onClick={() => setHeroSearch("")}
                    className="btn-3d-blue px-5 py-2 text-xs"
                  >
                    Tampilkan Semua
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {selectedHeroes.map((hero) => (
                    <Link
                      key={hero.id}
                      href={`/pahlawan/${hero.slug}`}
                      className="group card-playful p-4 flex flex-col justify-between gap-3 hover:-translate-y-1 hover:border-joy-blue bg-white"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="relative shrink-0">
                          <img
                            src={hero.fotoUrl}
                            alt={hero.nama}
                            className="w-16 h-20 rounded-2xl object-cover object-top border-2 border-joy-yellow bg-cream-100"
                          />
                          <span className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-joy-red text-white border-2 border-white flex items-center justify-center shadow-sm">
                            <Award className="w-3 h-3" />
                          </span>
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <h3 className="font-display font-bold text-base text-navy-900 group-hover:text-joy-red transition-colors leading-snug line-clamp-2">
                            {hero.nama}
                          </h3>
                          {hero.julukan && (
                            <p className="text-xs font-bold text-joy-blueDark line-clamp-1">
                              {hero.julukan}
                            </p>
                          )}
                          <span className="inline-block px-2 py-0.5 rounded-full bg-joy-yellowLight text-navy-900 text-[10px] font-extrabold">
                            SK {hero.tahunSk || "-"}
                          </span>
                        </div>
                      </div>

                      {hero.quote && (
                        <p className="text-xs font-semibold text-navy-700 line-clamp-2 bg-cream-50 rounded-xl p-2.5 border border-slate-100 flex items-start gap-1.5">
                          <Quote className="w-3.5 h-3.5 text-joy-orange shrink-0 mt-0.5" />
                          <span>&ldquo;{hero.quote}&rdquo;</span>
                        </p>
                      )}

                      <div className="flex items-center justify-end text-xs font-extrabold text-joy-blueDark group-hover:text-joy-red">
                        Baca Kisahnya <ArrowRight className="w-3.5 h-3.5 ml-1" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-white border-t-2 border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <Link
                href={`/pahlawan?provinsi=${encodeURIComponent(selectedProvince.key)}`}
                className="btn-3d-yellow px-5 py-2.5 text-xs sm:text-sm"
              >
                Buka Halaman Direktori {selectedProvince.label}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => setSelectedProvince(null)}
                className="btn-3d-white px-5 py-2.5 text-xs sm:text-sm"
              >
                Tutup Peta
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
