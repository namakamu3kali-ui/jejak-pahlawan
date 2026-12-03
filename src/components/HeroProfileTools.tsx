"use client";

import { useState } from "react";
import { Check, Copy, Download, Quote, Share2, Sparkles } from "lucide-react";
import type { HeroPublic } from "@/lib/types";

export default function HeroProfileTools({ hero }: { hero: HeroPublic }) {
  const [copiedQuote, setCopiedQuote] = useState(false);

  const pageUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `https://jejakpahlawan.id/pahlawan/${hero.slug}`;

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedQuote(true);
      setTimeout(() => setCopiedQuote(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const downloadQuoteCardPng = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Bright playful sky-to-cream gradient matching clay map theme
    const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
    grad.addColorStop(0, "#D7EEF8");
    grad.addColorStop(0.55, "#FFFDF7");
    grad.addColorStop(1, "#FFF8D6");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1080);

    // Playful yellow rounded-look border
    ctx.strokeStyle = "#FFC800";
    ctx.lineWidth = 14;
    ctx.strokeRect(48, 48, 984, 984);

    ctx.fillStyle = "#FF4B4B";
    ctx.font = "bold 28px sans-serif";
    ctx.fillText("JEJAK PAHLAWAN INDONESIA", 100, 145);

    // Quote text word-wrapped
    ctx.fillStyle = "#1F2A44";
    ctx.font = "bold 46px sans-serif";
    const quoteBody = `“${hero.quote || `Keteladanan ${hero.nama} terus hidup menyinari sejarah Indonesia.`}”`;
    const words = quoteBody.split(" ");
    let line = "";
    let y = 320;
    const maxW = 880;
    for (const word of words) {
      const test = line + word + " ";
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line.trim(), 100, y);
        line = word + " ";
        y += 68;
      } else {
        line = test;
      }
    }
    ctx.fillText(line.trim(), 100, y);

    // Hero Name & Province
    ctx.fillStyle = "#148EC9";
    ctx.font = "bold 40px sans-serif";
    ctx.fillText(`— ${hero.nama}`, 100, 860);

    ctx.fillStyle = "#5C6F94";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText(
      `${hero.provinsi}  •  Pahlawan Nasional RI (SK ${hero.tahunSk || "-"})`,
      100,
      918
    );

    const link = document.createElement("a");
    link.download = `kutipan-${hero.slug}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const shareText = hero.quote
    ? `"${hero.quote}" — ${hero.nama} (Pahlawan Nasional RI). Baca profil lengkapnya:`
    : `Kenali perjuangan ${hero.nama} (Pahlawan Nasional RI dari ${hero.provinsi}):`;

  const waShareUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${pageUrl}`)}`;
  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(pageUrl)}`;

  return (
    <div className="space-y-6">
      {/* Playful Shareable Quote Card (Sky & Sunny Clay Theme) */}
      <div className="rounded-[2rem] bg-gradient-to-br from-[#D7EEF8] via-[#FFFDF7] to-joy-yellowLight border-[3px] border-b-[7px] border-joy-blue/40 p-6 sm:p-8 relative overflow-hidden shadow-sm">
        <Quote className="w-16 h-16 text-joy-blue/15 absolute top-5 right-6" />
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-joy-yellowLight border-2 border-joy-yellow text-navy-900 text-xs font-extrabold mb-4">
          <Sparkles className="w-3.5 h-3.5 text-joy-orange" />
          Kartu Kutipan Inspiratif
        </div>
        <blockquote className="font-display font-bold text-xl sm:text-2xl leading-relaxed text-navy-900">
          &ldquo;
          {hero.quote ||
            `Semangat pengabdian ${hero.nama} menjadi warisan luhur bagi kemerdekaan dan martabat bangsa Indonesia.`}
          &rdquo;
        </blockquote>
        <div className="mt-4 text-sm sm:text-base font-extrabold text-joy-blueDark">
          &mdash; {hero.nama}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 mt-6 pt-5 border-t-2 border-joy-blue/15">
          <button
            type="button"
            onClick={downloadQuoteCardPng}
            className="btn-3d-yellow px-4 py-2 text-xs"
          >
            <Download className="w-3.5 h-3.5" /> Unduh Kartu PNG
          </button>
          <a
            href={waShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-3d-green px-4 py-2 text-xs"
          >
            <Share2 className="w-3.5 h-3.5" /> Bagikan WhatsApp
          </a>
          <a
            href={xShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-3d-blue px-4 py-2 text-xs"
          >
            Bagikan ke X
          </a>
          <button
            type="button"
            onClick={() => copyText(shareText)}
            className="btn-3d-white px-4 py-2 text-xs"
          >
            {copiedQuote ? (
              <Check className="w-3.5 h-3.5 text-joy-greenDark" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copiedQuote ? "Tersalin!" : "Salin Kutipan"}
          </button>
        </div>
      </div>
    </div>
  );
}
