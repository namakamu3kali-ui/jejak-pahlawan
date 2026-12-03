import Link from "next/link";
import { Heart, Mail, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import type { SiteSettings } from "@/lib/types";

export default function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="bg-[#1B4D89] text-white border-t-[6px] border-joy-yellow mt-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        {/* Brand Column */}
        <div className="md:col-span-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-joy-red border-2 border-b-4 border-joy-redDark text-white flex items-center justify-center overflow-hidden shadow-sm">
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings.siteName}
                  className="w-full h-full object-contain bg-white p-1"
                />
              ) : (
                <Sparkles className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="font-display font-bold text-xl text-white">
                {settings.siteName}{" "}
                <span className="text-joy-yellow">{settings.siteAccent}</span>
              </div>
              <div className="text-xs font-bold text-sky-200">
                Belajar Sejarah Jadi Seru &amp; Menyenangkan!
              </div>
            </div>
          </div>
          <p className="text-sm text-sky-100 leading-relaxed max-w-sm font-medium">
            Portal petualangan sejarah yang ceria, aman, dan ramah untuk anak SD–SMP, guru,
            serta keluarga Indonesia dalam mengenal para Pahlawan Nasional.
          </p>
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-sky-100 pt-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10">
              <MapPin className="w-3.5 h-3.5 text-joy-yellow" /> {settings.contactLocation}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10">
              <Mail className="w-3.5 h-3.5 text-joy-yellow" /> {settings.contactEmail}
            </span>
          </div>
        </div>

        {/* Quick Links */}
        <div className="md:col-span-3">
          <h3 className="font-display font-bold text-joy-yellow text-base mb-4">
            Yuk Jelajahi!
          </h3>
          <ul className="space-y-2.5 text-sm font-bold text-sky-100">
            <li>
              <Link href="/" className="hover:text-joy-yellow transition-colors">
                Beranda Utama
              </Link>
            </li>
            <li>
              <Link href="/pahlawan" className="hover:text-joy-yellow transition-colors">
                Galeri Pahlawan Nasional
              </Link>
            </li>
            <li>
              <Link href="/kuis" className="hover:text-joy-yellow transition-colors">
                Kuis Tebak Pahlawan
              </Link>
            </li>
            <li>
              <Link href="/berita" className="hover:text-joy-yellow transition-colors">
                Cerita &amp; Fakta Sejarah
              </Link>
            </li>
            <li>
              <Link href="/arsip" className="hover:text-joy-yellow transition-colors">
                Arsip &amp; Lembar Kerja
              </Link>
            </li>
            <li>
              <Link href="/toko" className="hover:text-joy-yellow transition-colors">
                Toko Buku &amp; Poster
              </Link>
            </li>
          </ul>
        </div>

        {/* Parents & Teachers Note */}
        <div className="md:col-span-4 space-y-4">
          <div className="rounded-3xl bg-white/10 border-2 border-white/15 p-5 space-y-3">
            <h3 className="font-display font-bold text-white text-base">
              Aman untuk Anak &amp; Sekolah
            </h3>
            <p className="text-xs text-sky-100 leading-relaxed font-medium">
              Seluruh informasi pahlawan bersumber dari data resmi Keputusan Presiden dan
              dikurasi agar mudah dipahami anak-anak. Data internal petugas makam tetap terjaga
              aman di Panel Admin.
            </p>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 text-xs font-extrabold px-4 py-2.5 rounded-2xl bg-joy-yellow text-navy-900 border-b-4 border-joy-yellowDark hover:bg-[#FFD324] transition-all active:translate-y-0.5 active:border-b-2"
            >
              <ShieldCheck className="w-4 h-4" />
              Panel Admin &amp; Kurator
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15 bg-[#153D6E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-bold text-sky-200">
          <span>
            &copy; {new Date().getFullYear()} {settings.siteName} {settings.siteAccent}.
          </span>
          <span className="inline-flex items-center gap-1.5">
            Dibuat dengan <Heart className="w-3.5 h-3.5 text-joy-red fill-joy-red" /> untuk
            Generasi Hebat Indonesia
          </span>
        </div>
      </div>
    </footer>
  );
}
