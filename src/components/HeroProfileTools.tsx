"use client";

import { useState } from "react";
import { Check, Copy, Download, Quote, Share2, Sparkles } from "lucide-react";
import type { HeroPublic } from "@/lib/types";

export default function HeroProfileTools({ hero }: { hero: HeroPublic }) {
  const [copiedQuote, setCopiedQuote] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const pageUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `https://jejak-pahlawan-mu.vercel.app/pahlawan/${hero.slug}`;

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedQuote(true);
      setTimeout(() => setCopiedQuote(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const downloadQuoteCardPng = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      const W = 1080;
      const H = 1350;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const drawRoundedRect = (x: number, y: number, w: number, h: number, r: number) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
      };

      const wrapLines = (text: string, maxW: number, maxLines: number): string[] => {
        const words = text.trim().split(/\s+/);
        const lines: string[] = [];
        let cur = "";
        for (const word of words) {
          const test = cur ? `${cur} ${word}` : word;
          if (ctx.measureText(test).width > maxW && cur) {
            lines.push(cur);
            cur = word;
            if (lines.length >= maxLines) break;
          } else {
            cur = test;
          }
        }
        if (cur && lines.length < maxLines) lines.push(cur);
        if (lines.length === maxLines && words.join(" ").length > lines.join(" ").length + 3) {
          lines[maxLines - 1] = lines[maxLines - 1].replace(/\s+\S*$/, "") + "…";
        }
        return lines;
      };

      // 1. Background gradient (sky blue -> warm ivory cream)
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, "#D7EEF8");
      grad.addColorStop(0.42, "#FFFDF7");
      grad.addColorStop(1, "#F7E9CE");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Outer rounded gold border
      ctx.save();
      drawRoundedRect(34, 34, W - 68, H - 68, 42);
      ctx.strokeStyle = "#FFC800";
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.restore();

      // 2. Top Header Brand Pill
      ctx.save();
      drawRoundedRect(76, 74, 470, 52, 26);
      ctx.fillStyle = "#FF4B4B";
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 22px system-ui, -apple-system, sans-serif";
      ctx.fillText("JEJAK PAHLAWAN INDONESIA", 112, 108);
      ctx.restore();

      ctx.fillStyle = "#1B4D89";
      ctx.font = "800 22px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText("PAHLAWAN NASIONAL RI", W - 82, 108);
      ctx.textAlign = "left";

      // 3. Hero Portrait (Left) + Identity & Biodata (Right)
      const photoX = 78;
      const photoY = 160;
      const photoW = 320;
      const photoH = 400;

      // Portrait card shadow & white frame
      ctx.save();
      ctx.shadowColor = "rgba(27, 77, 137, 0.16)";
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 10;
      drawRoundedRect(photoX - 10, photoY - 10, photoW + 20, photoH + 20, 32);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.restore();

      // Load & draw hero image with object-cover object-top crop
      const img = await new Promise<HTMLImageElement | null>((resolve) => {
        const el = new Image();
        el.crossOrigin = "anonymous";
        el.onload = () => resolve(el);
        el.onerror = () => resolve(null);
        el.src = hero.fotoUrl;
      });

      ctx.save();
      drawRoundedRect(photoX, photoY, photoW, photoH, 24);
      ctx.clip();
      ctx.fillStyle = "#F5E9D3";
      ctx.fillRect(photoX, photoY, photoW, photoH);
      if (img && img.naturalWidth > 0) {
        const scale = Math.max(photoW / img.naturalWidth, photoH / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        const dx = photoX + (photoW - dw) / 2;
        const dy = photoY; // object-top so head/face is always framed nicely
        ctx.drawImage(img, dx, dy, dw, dh);
      }
      ctx.restore();

      // Right column: Province + SK badges, Name, Julukan, Biodata
      const infoX = 438;
      const infoW = W - infoX - 78;
      let curY = 168;

      // Province badge
      const provText = (hero.provinsi || "INDONESIA").toUpperCase();
      ctx.font = "800 18px system-ui, -apple-system, sans-serif";
      const provW = Math.min(ctx.measureText(provText).width + 36, infoW - 140);
      drawRoundedRect(infoX, curY, provW, 38, 19);
      ctx.fillStyle = "#9E1F2A";
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(provText, infoX + 18, curY + 25, provW - 36);

      if (hero.tahunSk) {
        const skBadge = `SK ${hero.tahunSk}`;
        const skW = ctx.measureText(skBadge).width + 32;
        drawRoundedRect(infoX + provW + 12, curY, skW, 38, 19);
        ctx.fillStyle = "#FFE58F";
        ctx.fill();
        ctx.fillStyle = "#1F2A44";
        ctx.fillText(skBadge, infoX + provW + 28, curY + 25);
      }
      curY += 60;

      // Hero Name
      ctx.fillStyle = "#141D33";
      ctx.font = "800 38px system-ui, -apple-system, sans-serif";
      const nameLines = wrapLines(hero.nama, infoW, 3);
      for (const ln of nameLines) {
        ctx.fillText(ln, infoX, curY + 28);
        curY += 46;
      }

      // Julukan
      if (hero.julukan) {
        ctx.fillStyle = "#9E1F2A";
        ctx.font = "italic 600 21px system-ui, -apple-system, sans-serif";
        const julLines = wrapLines(`“${hero.julukan}”`, infoW, 2);
        for (const ln of julLines) {
          ctx.fillText(ln, infoX, curY + 14);
          curY += 28;
        }
        curY += 8;
      } else {
        curY += 6;
      }

      // Biodata Box
      const lahirStr = [hero.tempatLahir, hero.tanggalLahir].filter(Boolean).join(", ") || "-";
      const wafatStr = [hero.tempatWafat, hero.tanggalWafat].filter(Boolean).join(", ") || "-";
      const bioRows: Array<[string, string]> = [
        ["Lahir", lahirStr],
        ["Wafat", wafatStr],
        ["No. SK", hero.noSk || "-"],
        ["Tgl. SK", hero.tanggalSk || "-"],
      ];

      const bioBoxY = Math.max(curY + 6, 330);
      const bioBoxH = 236;
      ctx.save();
      drawRoundedRect(infoX, bioBoxY, infoW, bioBoxH, 24);
      ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
      ctx.fill();
      ctx.strokeStyle = "rgba(27, 77, 137, 0.14)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      let rowY = bioBoxY + 42;
      for (const [label, val] of bioRows) {
        ctx.fillStyle = "#64748B";
        ctx.font = "700 19px system-ui, -apple-system, sans-serif";
        ctx.fillText(label, infoX + 22, rowY);

        ctx.fillStyle = "#141D33";
        ctx.font = "700 20px system-ui, -apple-system, sans-serif";
        const valText = val.length > 36 ? val.slice(0, 35) + "…" : val;
        ctx.fillText(valText, infoX + 122, rowY, infoW - 144);
        rowY += 52;
      }

      // 4. Inspirational Quote Box (Middle)
      const qBoxX = 76;
      const qBoxY = 606;
      const qBoxW = W - 152;
      const qBoxH = 440;

      ctx.save();
      ctx.shadowColor = "rgba(27, 77, 137, 0.08)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      drawRoundedRect(qBoxX, qBoxY, qBoxW, qBoxH, 32);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.strokeStyle = "#F5D061";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();

      // Left accent stripe inside quote box
      drawRoundedRect(qBoxX + 28, qBoxY + 36, 10, qBoxH - 72, 5);
      ctx.fillStyle = "#FF9600";
      ctx.fill();

      // Quote pill title
      ctx.fillStyle = "#D97706";
      ctx.font = "800 21px system-ui, -apple-system, sans-serif";
      ctx.fillText("KUTIPAN INSPIRATIF", qBoxX + 64, qBoxY + 66);

      // Quote text
      const quoteBody = `“${
        hero.quote ||
        `Semangat pengabdian ${hero.nama} menjadi warisan luhur bagi kemerdekaan dan martabat bangsa Indonesia.`
      }”`;
      const fontSize = quoteBody.length > 180 ? 29 : quoteBody.length > 110 ? 34 : 40;
      const lineGap = Math.round(fontSize * 1.45);
      ctx.fillStyle = "#1F2A44";
      ctx.font = `700 ${fontSize}px system-ui, -apple-system, sans-serif`;
      const qLines = wrapLines(quoteBody, qBoxW - 110, 6);
      let qY = qBoxY + 126;
      for (const ln of qLines) {
        ctx.fillText(ln, qBoxX + 64, qY);
        qY += lineGap;
      }

      ctx.fillStyle = "#148EC9";
      ctx.font = "800 25px system-ui, -apple-system, sans-serif";
      ctx.fillText(`— ${hero.nama}`, qBoxX + 64, qBoxY + qBoxH - 38, qBoxW - 100);

      // 5. Lokasi Makam Box (Bottom)
      const mBoxX = 76;
      const mBoxY = 1074;
      const mBoxW = W - 152;
      const mBoxH = 146;

      drawRoundedRect(mBoxX, mBoxY, mBoxW, mBoxH, 26);
      ctx.fillStyle = "rgba(27, 77, 137, 0.08)";
      ctx.fill();
      ctx.strokeStyle = "rgba(27, 77, 137, 0.18)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#1B4D89";
      ctx.font = "800 19px system-ui, -apple-system, sans-serif";
      ctx.fillText("LOKASI MAKAM / SITUS ZIARAH SEJARAH", mBoxX + 30, mBoxY + 42);

      const makamNama = hero.namaMakam || "Belum tercatat dalam basis data publik";
      const makamAlamat = hero.alamatMakam || hero.provinsi || "-";
      ctx.fillStyle = "#141D33";
      ctx.font = "800 24px system-ui, -apple-system, sans-serif";
      ctx.fillText(makamNama, mBoxX + 30, mBoxY + 84, mBoxW - 60);

      ctx.fillStyle = "#475569";
      ctx.font = "600 20px system-ui, -apple-system, sans-serif";
      ctx.fillText(makamAlamat, mBoxX + 30, mBoxY + 118, mBoxW - 60);

      // 6. Footer Credit
      ctx.fillStyle = "#5C6F94";
      ctx.font = "700 21px system-ui, -apple-system, sans-serif";
      ctx.fillText("jejak-pahlawan-mu.vercel.app", 78, 1272);
      ctx.textAlign = "right";
      ctx.fillText("Belajar Sejarah Jadi Seru & Menyenangkan!", W - 78, 1272);
      ctx.textAlign = "left";

      const link = document.createElement("a");
      link.download = `kartu-pahlawan-${hero.slug}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setDownloading(false);
    }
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
            disabled={downloading}
            className="btn-3d-yellow px-4 py-2 text-xs disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" />{" "}
            {downloading ? "Menyiapkan Kartu..." : "Unduh Kartu Lengkap PNG"}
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
