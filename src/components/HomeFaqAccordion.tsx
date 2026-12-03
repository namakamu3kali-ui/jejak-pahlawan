"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

const FAQS = [
  {
    q: "Apakah semua kisah pahlawan di sini asli dan akurat?",
    a: "Benar banget! Semua profil Pahlawan Nasional bersumber dari data resmi Keputusan Presiden (SK Penganugerahan), lengkap dengan foto arsip asli dan kutipan keren yang sudah diverifikasi.",
    color: "bg-joy-blueLight text-joy-blueDark border-joy-blue/30",
  },
  {
    q: "Boleh nggak dipakai buat tugas sekolah atau presentasi?",
    a: "Boleh dong! Malah cocok banget buat tugas SD, SMP, sampai SMA. Di setiap halaman pahlawan ada tombol 'Salin Sitasi' dan kartu kutipan yang bisa langsung kamu unduh jadi gambar!",
    color: "bg-joy-greenLight text-joy-greenDark border-joy-green/30",
  },
  {
    q: "Ada kuis atau permainan serunya nggak?",
    a: "Ada dong! Kamu bisa langsung coba 'Kuis Tebak Pahlawan' gratis bareng teman atau orang tua. Cocok buat latihan ulangan sejarah sambil seru-seruan!",
    color: "bg-joy-yellowLight text-joy-yellowDark border-joy-yellow/40",
  },
  {
    q: "Apakah website ini aman untuk anak-anak?",
    a: "Sangat aman! Kontennya ramah keluarga dan edukatif. Semua informasi internal pengelola atau petugas makam disimpan terpisah di Panel Admin khusus, tidak pernah muncul di halaman publik.",
    color: "bg-joy-purpleLight text-joy-purpleDark border-joy-purple/30",
  },
];

export default function HomeFaqAccordion() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="space-y-3.5">
      {FAQS.map((item, idx) => {
        const open = openIdx === idx;
        return (
          <div
            key={idx}
            className={`rounded-3xl border-2 border-b-[5px] transition-all overflow-hidden ${
              open
                ? "bg-white border-joy-blue shadow-sm"
                : "bg-white border-slate-200 hover:border-slate-300"
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIdx(open ? null : idx)}
              className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left group"
            >
              <div className="flex items-center gap-3.5">
                <span
                  className={`w-9 h-9 rounded-2xl border flex items-center justify-center shrink-0 ${item.color}`}
                >
                  <HelpCircle className="w-5 h-5" />
                </span>
                <span className="font-display font-bold text-base sm:text-lg text-navy-900 group-hover:text-joy-blueDark transition-colors">
                  {item.q}
                </span>
              </div>
              <span
                className={`w-9 h-9 rounded-2xl border-2 border-b-4 flex items-center justify-center shrink-0 transition-all ${
                  open
                    ? "bg-joy-blue text-white border-joy-blueDark rotate-180"
                    : "bg-cream-50 text-navy-700 border-slate-200"
                }`}
              >
                <ChevronDown className="w-5 h-5" />
              </span>
            </button>
            {open && (
              <div className="px-5 sm:px-6 pb-5 pt-0 pl-[4.25rem] sm:pl-[4.75rem]">
                <p className="text-sm sm:text-base text-navy-700 leading-relaxed font-semibold">
                  {item.a}
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
