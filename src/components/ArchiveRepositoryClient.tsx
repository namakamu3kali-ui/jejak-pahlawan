"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileText,
  Lock,
  Mail,
  ShieldAlert,
  Unlock,
  X,
} from "lucide-react";
import type { ArchiveItem } from "@/lib/types";
import ArchiveBookshelf3D from "@/components/threeui/ArchiveBookshelf3D";

export default function ArchiveRepositoryClient({ archives }: { archives: ArchiveItem[] }) {
  const [filter, setFilter] = useState<"ALL" | "terbuka" | "eksklusif">("ALL");

  // Open Archive Email Gate Modal State
  const [selectedOpen, setSelectedOpen] = useState<ArchiveItem | null>(null);
  const [email, setEmail] = useState("");
  const [nama, setNama] = useState("");
  const [instansi, setInstansi] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [unlockedUrl, setUnlockedUrl] = useState("");

  // Exclusive Archive Protected View-Only Modal State
  const [selectedExclusive, setSelectedExclusive] = useState<ArchiveItem | null>(null);
  const [pageIdx, setPageIdx] = useState(0);

  const visible = archives.filter((a) => (filter === "ALL" ? true : a.mode === filter));

  const openDownloadModal = (item: ArchiveItem) => {
    setSelectedOpen(item);
    setErrorMsg("");
    setUnlockedUrl("");
  };

  const handleRequestDownload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOpen) return;
    setSubmitting(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/archives/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          archiveId: selectedOpen.id,
          email,
          nama,
          instansi,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal memproses permintaan.");
      } else {
        setUnlockedUrl(data.fileUrl);
      }
    } catch {
      setErrorMsg("Terjadi gangguan koneksi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* ThreeUI-Inspired Interactive 3D Archive Bookshelf */}
      <ArchiveBookshelf3D
        heading="Rak Arsip Digital 3D Interaktif"
        volumes={archives.map((ar) => ({
          id: ar.id,
          title: ar.judul,
          subtitle: `${ar.kategori} • ${ar.halamanJumlah} halaman • ${ar.sumber}`,
          badge: ar.mode === "terbuka" ? "Arsip Terbuka" : "Eksklusif • View-Only",
          year: ar.tahunDokumen,
          color: ar.coverColor || (ar.mode === "eksklusif" ? "#4A1525" : "#2C4A3E"),
          description: ar.deskripsi,
          isExclusive: ar.mode === "eksklusif",
          actionLabel: ar.mode === "terbuka" ? "Unduh Gratis" : "Baca di Browser",
          onSelect: () => {
            if (ar.mode === "terbuka") {
              openDownloadModal(ar);
            } else {
              setSelectedExclusive(ar);
              setPageIdx(0);
            }
          },
        }))}
      />

      {/* Mode Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setFilter("ALL")}
          className={`px-4 py-2 text-xs font-semibold rounded-full border transition-colors ${
            filter === "ALL"
              ? "bg-[#141715] text-white border-[#141715]"
              : "bg-white text-neutral-700 border-neutral-200 hover:border-[#141715]"
          }`}
        >
          Semua Koleksi ({archives.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter("terbuka")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full border transition-colors ${
            filter === "terbuka"
              ? "bg-emerald-800 text-white border-emerald-800"
              : "bg-white text-emerald-900 border-emerald-800/30 hover:bg-emerald-50"
          }`}
        >
          <Unlock className="w-3.5 h-3.5" /> Arsip Terbuka (Gratis + Email)
        </button>
        <button
          type="button"
          onClick={() => setFilter("eksklusif")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full border transition-colors ${
            filter === "eksklusif"
              ? "bg-crimson-800 text-white border-crimson-800"
              : "bg-white text-crimson-800 border-crimson-800/30 hover:bg-crimson-100/50"
          }`}
        >
          <Lock className="w-3.5 h-3.5" /> Arsip Eksklusif (View-Only Watermark)
        </button>
      </div>

      {/* Archive Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((item) => (
          <div
            key={item.id}
            className="bg-white border border-neutral-200/80 rounded-2xl overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-lg transition-shadow"
          >
            <div>
              <div
                className="p-5 text-parchment-50 flex items-center justify-between"
                style={{ backgroundColor: item.coverColor || "#7A1C28" }}
              >
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest bg-black/25 px-2.5 py-1 rounded-sm">
                  {item.mode === "terbuka" ? (
                    <>
                      <Unlock className="w-3 h-3" /> Arsip Terbuka
                    </>
                  ) : (
                    <>
                      <Lock className="w-3 h-3" /> Eksklusif &bull; View-Only
                    </>
                  )}
                </span>
                <span className="text-xs font-mono opacity-85">{item.tahunDokumen}</span>
              </div>

              <div className="p-5 space-y-3">
                <div className="text-[11px] uppercase tracking-wider font-semibold text-gold-700">
                  {item.kategori} &bull; {item.halamanJumlah} halaman
                </div>
                <h2 className="font-serif font-bold text-lg text-ink-900 leading-snug">
                  {item.judul}
                </h2>
                <p className="text-sm text-ink-600 font-editorial leading-relaxed">
                  {item.deskripsi}
                </p>
                <div className="text-xs text-ink-400">Sumber: {item.sumber}</div>
              </div>
            </div>

            <div className="p-5 pt-3 border-t border-ink-900/10 flex items-center justify-between gap-3">
              {item.mode === "terbuka" ? (
                <>
                  <span className="text-xs text-ink-500">
                    {item.downloadsCount} unduhan
                  </span>
                  <button
                    type="button"
                    onClick={() => openDownloadModal(item)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold rounded-sm transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" /> Unduh Gratis
                  </button>
                </>
              ) : (
                <>
                  <span className="text-xs text-crimson-800 font-medium inline-flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5" /> Proteksi Watermark
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedExclusive(item);
                      setPageIdx(0);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-crimson-800 hover:bg-crimson-900 text-parchment-50 text-xs font-semibold rounded-sm transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" /> Baca di Browser
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* MODAL 1: OPEN ARCHIVE EMAIL GATE */}
      {selectedOpen && (
        <div className="fixed inset-0 z-50 bg-ink-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-parchment-50 border border-ink-900/20 rounded-sm max-w-md w-full p-6 space-y-4 relative shadow-xl">
            <button
              type="button"
              onClick={() => setSelectedOpen(null)}
              className="absolute top-4 right-4 text-ink-500 hover:text-ink-900"
              aria-label="Tutup"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-emerald-800">
              <Mail className="w-4 h-4" /> Akses Arsip Terbuka
            </div>
            <h3 className="font-serif text-xl font-bold text-ink-900 leading-snug">
              {selectedOpen.judul}
            </h3>

            {unlockedUrl ? (
              <div className="bg-emerald-50 border border-emerald-700/25 p-5 rounded-sm space-y-3 text-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
                <p className="text-sm font-semibold text-emerald-950">
                  Terima kasih! Tautan unduhan arsip sudah terbuka.
                </p>
                <a
                  href={unlockedUrl}
                  download
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold rounded-sm"
                >
                  <Download className="w-4 h-4" /> Unduh Dokumen Sekarang
                </a>
              </div>
            ) : (
              <form onSubmit={handleRequestDownload} className="space-y-3">
                <p className="text-xs text-ink-600">
                  Masukkan alamat email Anda untuk membuka akses unduh gratis dokumen ini untuk
                  keperluan belajar atau riset.
                </p>
                <div>
                  <label className="block text-xs font-semibold text-ink-700 mb-1">
                    Email Aktif *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@sekolah.sch.id"
                    className="w-full px-3 py-2 text-sm bg-white border border-ink-900/20 rounded-sm focus:outline-none focus:border-crimson-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-700 mb-1">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Opsional"
                    className="w-full px-3 py-2 text-sm bg-white border border-ink-900/20 rounded-sm focus:outline-none focus:border-crimson-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-700 mb-1">
                    Sekolah / Kampus / Instansi
                  </label>
                  <input
                    type="text"
                    value={instansi}
                    onChange={(e) => setInstansi(e.target.value)}
                    placeholder="Opsional"
                    className="w-full px-3 py-2 text-sm bg-white border border-ink-900/20 rounded-sm focus:outline-none focus:border-crimson-800"
                  />
                </div>
                {errorMsg && <p className="text-xs text-crimson-700 font-medium">{errorMsg}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 bg-crimson-800 hover:bg-crimson-900 disabled:opacity-60 text-parchment-50 text-sm font-semibold rounded-sm transition-colors"
                >
                  {submitting ? "Memproses..." : "Buka Tautan Unduhan Gratis"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL 2: EXCLUSIVE ARCHIVE PROTECTED VIEW-ONLY READER */}
      {selectedExclusive && (
        <div
          className="fixed inset-0 z-50 bg-ink-900/85 backdrop-blur-sm flex items-center justify-center p-4 exclusive-protected"
          onContextMenu={(e) => e.preventDefault()}
          onCopy={(e) => e.preventDefault()}
        >
          <div className="bg-parchment-50 border border-gold-500/40 rounded-sm max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Reader Header */}
            <div className="bg-ink-900 text-parchment-50 px-5 py-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-gold-200 font-semibold">
                  <Lock className="w-3 h-3" /> Mode Baca Eksklusif &bull; Proteksi Unduhan &amp; Salin Aktif
                </div>
                <h3 className="font-serif font-bold text-base sm:text-lg truncate mt-0.5">
                  {selectedExclusive.judul}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedExclusive(null)}
                className="p-1.5 text-parchment-200 hover:text-white"
                aria-label="Tutup pembaca"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Watermarked Document Canvas */}
            <div className="relative flex-1 overflow-y-auto p-6 sm:p-10 bg-parchment-100">
              {/* Repeating Diagonal Watermark Overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute inset-0 overflow-hidden flex flex-wrap items-center justify-center gap-16 opacity-[0.09] -rotate-24"
              >
                {Array.from({ length: 12 }).map((_, i) => (
                  <div
                    key={i}
                    className="font-serif font-bold text-xl tracking-[0.25em] text-crimson-900 whitespace-nowrap"
                  >
                    JEJAK PAHLAWAN &bull; VIEW ONLY &bull; DILARANG UNDUH
                  </div>
                ))}
              </div>

              <div className="relative z-10 bg-parchment-50 border border-ink-900/15 p-6 sm:p-10 rounded-sm shadow-inner min-h-[340px]">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-widest text-ink-400 border-b border-ink-900/10 pb-3 mb-5">
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" /> {selectedExclusive.sumber}
                  </span>
                  <span>
                    Halaman {pageIdx + 1} / {Math.max(1, selectedExclusive.previewPages.length)}
                  </span>
                </div>
                <div className="font-editorial text-ink-900 text-base leading-relaxed whitespace-pre-line">
                  {selectedExclusive.previewPages[pageIdx] ||
                    "Konten naskah eksklusif sedang dimuat oleh kurator."}
                </div>
              </div>
            </div>

            {/* Reader Footer Pagination */}
            <div className="bg-parchment-200/70 px-5 py-3 flex items-center justify-between border-t border-ink-900/12">
              <span className="text-[11px] text-ink-600">
                Watermark otomatis aktif &bull; Fitur cetak &amp; klik-kanan dinonaktifkan
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pageIdx <= 0}
                  onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
                  className="px-3 py-1.5 text-xs font-semibold bg-parchment-50 border border-ink-900/20 rounded-sm disabled:opacity-40 inline-flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Sebelumnya
                </button>
                <button
                  type="button"
                  disabled={pageIdx >= selectedExclusive.previewPages.length - 1}
                  onClick={() =>
                    setPageIdx((p) => Math.min(selectedExclusive.previewPages.length - 1, p + 1))
                  }
                  className="px-3 py-1.5 text-xs font-semibold bg-ink-900 text-parchment-50 rounded-sm disabled:opacity-40 inline-flex items-center gap-1"
                >
                  Berikutnya <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
