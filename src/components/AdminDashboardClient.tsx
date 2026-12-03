"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Edit3,
  ExternalLink,
  FileArchive,
  Gamepad2,
  Image as ImageIcon,
  LayoutTemplate,
  Lock,
  LogOut,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import type {
  ArchiveDownloadLog,
  ArchiveItem,
  Article,
  CustomQuizQuestion,
  HeroAdmin,
  ShopProduct,
  SiteSettings,
} from "@/lib/types";
import { formatRupiah } from "@/lib/utils";
import RichTextEditor from "@/components/RichTextEditor";

interface AdminInfo {
  email: string;
  name: string;
}

interface Stats {
  heroesTotal: number;
  heroesWithPhoto: number;
  heroesWithPetugas: number;
  articlesTotal: number;
  archivesTotal: number;
  downloadsTotal: number;
  productsTotal: number;
}

const EMPTY_ARTICLE = {
  id: 0,
  judul: "",
  kategori: "Berita",
  penulis: "Redaksi Jejak Pahlawan",
  ringkasan: "",
  konten: "",
  coverUrl: "/images/pahlawan/mohammad-hoesni-thamrin.jpg",
  featured: false,
};

const EMPTY_ARCHIVE = {
  id: 0,
  judul: "",
  kategori: "Dokumen Sejarah",
  tahunDokumen: "2026",
  sumber: "Redaksi Jejak Pahlawan",
  mode: "terbuka" as "terbuka" | "eksklusif",
  deskripsi: "",
  fileUrl: "/archives/modul-kronologi-235-pahlawan.txt",
  previewText: "",
};

const EMPTY_PRODUCT = {
  id: 0,
  nama: "",
  kategori: "E-Book",
  harga: "79000",
  hargaCoret: "120000",
  badge: "Baru",
  deskripsi: "",
  fitur: "Format PDF HD\nLisensi penggunaan pendidikan",
  coverUrl: "/images/pahlawan/mohammad-hoesni-thamrin.jpg",
  whatsappNumber: "6281234567890",
  paymentLink: "",
};

const EMPTY_QUIZ = {
  id: 0,
  prompt: "",
  imageUrl: "",
  quoteText: "",
  optionA: "",
  optionB: "",
  optionC: "",
  optionD: "",
  correctOption: "A" as "A" | "B" | "C" | "D",
  explanation: "",
  isActive: true,
};

export default function AdminDashboardClient({
  initialAdmin,
}: {
  initialAdmin: AdminInfo | null;
}) {
  const [admin, setAdmin] = useState<AdminInfo | null>(initialAdmin);
  const [email, setEmail] = useState("admin@jejakpahlawan.id");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [tab, setTab] = useState<"heroes" | "articles" | "archives" | "products" | "quiz" | "settings">("heroes");
  const [stats, setStats] = useState<Stats | null>(null);
  const [heroes, setHeroes] = useState<HeroAdmin[]>([]);
  const [heroSearch, setHeroSearch] = useState("");
  const [articles, setArticles] = useState<Article[]>([]);
  const [archives, setArchives] = useState<ArchiveItem[]>([]);
  const [downloads, setDownloads] = useState<ArchiveDownloadLog[]>([]);
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [quizQuestions, setQuizQuestions] = useState<CustomQuizQuestion[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState("");

  // Forms (support BOTH Create & Edit!)
  const [editingHero, setEditingHero] = useState<Partial<HeroAdmin> | null>(null);
  const [articleForm, setArticleForm] = useState(EMPTY_ARTICLE);
  const [archiveForm, setArchiveForm] = useState(EMPTY_ARCHIVE);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [quizForm, setQuizForm] = useState(EMPTY_QUIZ);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const loadAllData = async () => {
    const [hRes, aRes, arRes, pRes, qRes, sRes] = await Promise.all([
      fetch("/api/admin/heroes"),
      fetch("/api/admin/articles"),
      fetch("/api/admin/archives"),
      fetch("/api/admin/products"),
      fetch("/api/admin/quiz"),
      fetch("/api/admin/settings"),
    ]);
    if (hRes.ok) {
      const d = await hRes.json();
      setHeroes(d.heroes || []);
      setStats(d.stats || null);
    }
    if (aRes.ok) {
      const d = await aRes.json();
      setArticles(d.articles || []);
    }
    if (arRes.ok) {
      const d = await arRes.json();
      setArchives(d.archives || []);
      setDownloads(d.downloads || []);
    }
    if (pRes.ok) {
      const d = await pRes.json();
      setProducts(d.products || []);
    }
    if (qRes.ok) {
      const d = await qRes.json();
      setQuizQuestions(d.questions || []);
    }
    if (sRes.ok) {
      const d = await sRes.json();
      setSettings(d.settings || null);
    }
  };

  useEffect(() => {
    if (admin) loadAllData();
  }, [admin]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) setLoginError(data.error || "Login gagal.");
      else setAdmin(data.admin);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAdmin(null);
  };

  const uploadFile = async (
    file: File,
    target: "pahlawan" | "archives" | "branding" | "media",
    onSuccess: (url: string) => void
  ) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("target", target);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        onSuccess(data.url);
        notify("File / foto berhasil diunggah!");
      } else {
        notify(data.error || "Gagal mengunggah file.");
      }
    } finally {
      setUploading(false);
    }
  };

  const saveHero = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingHero) return;
    const isEdit = Boolean(editingHero.id);
    const res = await fetch("/api/admin/heroes", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingHero),
    });
    if (res.ok) {
      setEditingHero(null);
      notify(isEdit ? "Data pahlawan diperbarui!" : "Pahlawan baru ditambahkan!");
      loadAllData();
    }
  };

  const saveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = Boolean(articleForm.id);
    const res = await fetch("/api/admin/articles", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(articleForm),
    });
    if (res.ok) {
      setArticleForm(EMPTY_ARTICLE);
      notify(isEdit ? "Artikel berhasil diperbarui!" : "Artikel baru berhasil diterbitkan!");
      loadAllData();
    }
  };

  const saveArchive = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = Boolean(archiveForm.id);
    const res = await fetch("/api/admin/archives", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(archiveForm),
    });
    if (res.ok) {
      setArchiveForm(EMPTY_ARCHIVE);
      notify(isEdit ? "Arsip berhasil diperbarui!" : "Arsip digital baru disimpan!");
      loadAllData();
    }
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = Boolean(productForm.id);
    const res = await fetch("/api/admin/products", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(productForm),
    });
    if (res.ok) {
      setProductForm(EMPTY_PRODUCT);
      notify(isEdit ? "Produk toko berhasil diperbarui!" : "Produk toko baru ditambahkan!");
      loadAllData();
    }
  };

  const saveQuizQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = Boolean(quizForm.id);
    const res = await fetch("/api/admin/quiz", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(quizForm),
    });
    if (res.ok) {
      setQuizForm(EMPTY_QUIZ);
      notify(isEdit ? "Soal kuis berhasil diperbarui!" : "Soal kuis baru berhasil ditambahkan!");
      loadAllData();
    } else {
      const err = await res.json().catch(() => ({}));
      notify(err.error || "Gagal menyimpan soal kuis.");
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        notify("Semua pengaturan Beranda, Logo & Footer berhasil disimpan!");
      }
    } finally {
      setSavingSettings(false);
    }
  };

  // === LOGIN VIEW ===
  if (!admin) {
    return (
      <div className="min-h-[75vh] bg-[#F6F7F5] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white border border-neutral-200 rounded-2xl p-8 space-y-6 shadow-xl">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#111714] text-[#E6C36A] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="font-sans text-2xl font-bold text-[#141715]">Panel Admin CMS</h1>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Kelola data Pahlawan Nasional, berita + foto, arsip hybrid, toko sejarah, editor
              tampilan Beranda, dan data internal petugas makam.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Email Admin</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-[#F6F7F5] border border-neutral-200 rounded-xl focus:outline-none focus:border-crimson-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Kata Sandi</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="w-full px-4 py-2.5 text-sm bg-[#F6F7F5] border border-neutral-200 rounded-xl focus:outline-none focus:border-crimson-800"
              />
            </div>
            {loginError && <p className="text-xs text-crimson-700 font-semibold">{loginError}</p>}
            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 bg-[#141715] hover:bg-crimson-800 text-white text-sm font-bold rounded-full transition-colors shadow-sm"
            >
              {loginLoading ? "Memverifikasi..." : "Masuk ke Panel Admin"}
            </button>
          </form>

          <div className="bg-[#F6F7F5] border border-neutral-200 p-4 rounded-xl text-[11px] text-neutral-600 space-y-1">
            <div className="font-semibold text-[#141715]">Kredensial Default Lokal:</div>
            <div>Email: <code>admin@jejakpahlawan.id</code></div>
            <div>Sandi: <code>Merdeka1945!</code></div>
          </div>
        </div>
      </div>
    );
  }

  const filteredHeroes = heroes.filter((h) => {
    const q = heroSearch.trim().toLowerCase();
    if (!q) return true;
    return `${h.nama} ${h.provinsi} ${h.petugasMakam} ${h.namaMakam}`.toLowerCase().includes(q);
  });

  const inputCls =
    "w-full px-3.5 py-2.5 text-sm bg-[#F6F7F5] border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-crimson-800 transition-colors";

  return (
    <div className="bg-[#F6F7F5] min-h-screen pb-16">
      {/* Modern Dark Admin Header */}
      <div className="bg-[#111714] text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#E6C36A]">
              <ShieldCheck className="w-4 h-4" /> Panel Admin CMS &bull; Kurasi &amp; Tampilan
            </div>
            <h1 className="font-sans text-2xl sm:text-3xl font-bold tracking-tight">
              Dashboard Pengelola Situs
            </h1>
            <p className="text-xs text-neutral-400">
              Masuk sebagai <strong className="text-white">{admin.name}</strong> ({admin.email})
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-full bg-[#E6C36A] text-[#141715] hover:bg-[#f0d17f] transition-colors"
            >
              Lihat Beranda <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full bg-white/10 hover:bg-crimson-800 text-white transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" /> Keluar
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 bg-[#111714] text-white border border-[#E6C36A]/40 px-5 py-3.5 rounded-2xl text-sm font-semibold shadow-2xl">
            {toast}
          </div>
        )}

        {/* Stats Bento Cards */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-neutral-200/80 p-5 rounded-2xl shadow-sm">
              <div className="text-xs font-medium text-neutral-500">Total Pahlawan</div>
              <div className="font-sans text-3xl font-bold text-[#141715] mt-1">{stats.heroesTotal}</div>
              <div className="text-[11px] text-emerald-700 font-medium mt-1">
                {stats.heroesWithPhoto} potret arsip tersedia
              </div>
            </div>
            <div className="bg-white border border-crimson-800/25 p-5 rounded-2xl shadow-sm">
              <div className="text-xs font-semibold text-crimson-800">Petugas Makam (Privat)</div>
              <div className="font-sans text-3xl font-bold text-crimson-900 mt-1">{stats.heroesWithPetugas}</div>
              <div className="text-[11px] text-crimson-700 mt-1">Terisolasi dari API publik</div>
            </div>
            <div className="bg-white border border-neutral-200/80 p-5 rounded-2xl shadow-sm">
              <div className="text-xs font-medium text-neutral-500">Berita &amp; Arsip</div>
              <div className="font-sans text-3xl font-bold text-[#141715] mt-1">
                {stats.articlesTotal} <span className="text-neutral-300">/</span> {stats.archivesTotal}
              </div>
              <div className="text-[11px] text-neutral-500 mt-1">{stats.downloadsTotal} email unduhan arsip</div>
            </div>
            <div className="bg-white border border-neutral-200/80 p-5 rounded-2xl shadow-sm">
              <div className="text-xs font-medium text-neutral-500">Produk Toko Sejarah</div>
              <div className="font-sans text-3xl font-bold text-[#141715] mt-1">{stats.productsTotal}</div>
              <div className="text-[11px] text-neutral-500 mt-1">E-Book, Modul &amp; Poster</div>
            </div>
          </div>
        )}

        {/* Modern Pill Navigation Tabs */}
        <div className="bg-white p-2 rounded-2xl border border-neutral-200/80 flex flex-wrap gap-2 shadow-sm">
          {[
            { id: "heroes", label: "Pahlawan Nasional & Petugas", icon: Users },
            { id: "articles", label: `Berita & Cerita (${articles.length})`, icon: BookOpen },
            { id: "quiz", label: `Kelola Kuis (${quizQuestions.length})`, icon: Gamepad2 },
            { id: "archives", label: `Arsip Hybrid (${archives.length})`, icon: FileArchive },
            { id: "products", label: `Toko Sejarah (${products.length})`, icon: ShoppingBag },
            { id: "settings", label: "Editor Beranda & Logo", icon: LayoutTemplate },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-colors ${
                  tab === t.id
                    ? "bg-[#111714] text-[#E6C36A] shadow-sm"
                    : "text-neutral-600 hover:bg-[#F6F7F5] hover:text-[#141715]"
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* === TAB 1: PAHLAWAN NASIONAL & INTERNAL PETUGAS MAKAM === */}
        {tab === "heroes" && (
          <div className="space-y-4">
            <div className="bg-amber-50 border border-amber-300/80 px-5 py-3.5 rounded-2xl flex items-center gap-3 text-xs text-amber-950">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                <strong>Privasi Data Terjaga:</strong> Kolom <em>Petugas Makam</em>,{" "}
                <em>Kontak Petugas</em>, dan <em>Sumber Petugas</em> di sini <strong>HANYA</strong>{" "}
                tampil di Panel Admin dan tidak pernah dikirim ke halaman atau API publik.
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Cari pahlawan, provinsi, makam, atau petugas..."
                  className="w-full pl-11 pr-4 py-2.5 text-sm bg-white border border-neutral-200 rounded-full focus:outline-none focus:border-crimson-800"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  setEditingHero({
                    nama: "",
                    julukan: "",
                    provinsi: "",
                    noSk: "",
                    tanggalSk: "",
                    tahunSk: 2025,
                    tempatLahir: "",
                    tanggalLahir: "",
                    tempatWafat: "",
                    tanggalWafat: "",
                    namaMakam: "",
                    alamatMakam: "",
                    fotoUrl: "/images/pahlawan/default-placeholder.svg",
                    quote: "",
                    biografi: "",
                    petugasMakam: "",
                    kontakPetugas: "",
                    sumberPetugas: "",
                  })
                }
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-[#141715] hover:bg-crimson-800 text-white text-xs font-bold rounded-full transition-colors"
              >
                <Plus className="w-4 h-4" /> Tambah Pahlawan Baru
              </button>
            </div>

            <div className="overflow-x-auto border border-neutral-200/80 rounded-2xl bg-white shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#111714] text-neutral-200 uppercase tracking-wider">
                  <tr>
                    <th className="p-3.5">No</th>
                    <th className="p-3.5">Pahlawan</th>
                    <th className="p-3.5">Provinsi / SK</th>
                    <th className="p-3.5">Makam</th>
                    <th className="p-3.5 bg-crimson-900 text-white">Petugas Makam (Internal)</th>
                    <th className="p-3.5 bg-crimson-900 text-white">Kontak &amp; Sumber</th>
                    <th className="p-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredHeroes.slice(0, 50).map((h) => (
                    <tr key={h.id} className="hover:bg-[#F6F7F5]">
                      <td className="p-3.5 font-mono text-neutral-500">{h.no}</td>
                      <td className="p-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={h.fotoUrl}
                            alt={h.nama}
                            className="w-9 h-11 object-cover object-top rounded-lg shrink-0 bg-neutral-100"
                          />
                          <div>
                            <div className="font-bold text-[#141715]">{h.nama}</div>
                            <div className="text-[11px] text-neutral-500">
                              {h.tanggalLahir || "Lahir: -"} &bull; {h.hasPhoto ? "Ada Foto" : "Placeholder"}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-medium text-[#141715]">{h.provinsi}</div>
                        <div className="text-[11px] text-neutral-500">{h.noSk}</div>
                      </td>
                      <td className="p-3.5 max-w-[180px] truncate text-neutral-700">{h.namaMakam || "-"}</td>
                      <td className="p-3.5 bg-crimson-100/25 font-semibold text-crimson-900">
                        {h.petugasMakam || "-"}
                      </td>
                      <td className="p-3.5 bg-crimson-100/25 text-neutral-700">
                        <div>{h.kontakPetugas || "-"}</div>
                        <div className="text-[10px] text-neutral-500">{h.sumberPetugas || "-"}</div>
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setEditingHero(h)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#141715] text-white rounded-full hover:bg-crimson-800 font-semibold transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredHeroes.length > 50 && (
                <div className="p-3.5 text-center text-xs text-neutral-500 border-t border-neutral-100">
                  Menampilkan 50 teratas dari {filteredHeroes.length} pahlawan. Gunakan kotak pencarian di atas untuk menyaring tokoh spesifik.
                </div>
              )}
            </div>
          </div>
        )}

        {/* === TAB 2: BERITA & CERITA SEJARAH (FULL EDIT + UPLOAD FOTO COVER) === */}
        {tab === "articles" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={saveArticle}
              className="lg:col-span-5 bg-white border border-neutral-200/80 p-6 rounded-2xl space-y-4 shadow-sm h-fit"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-sans text-lg font-bold text-[#141715]">
                  {articleForm.id ? "Edit Berita / Cerita Sejarah" : "Tulis Berita / Cerita Baru"}
                </h2>
                {articleForm.id > 0 && (
                  <button
                    type="button"
                    onClick={() => setArticleForm(EMPTY_ARTICLE)}
                    className="text-xs font-semibold text-crimson-800 hover:underline"
                  >
                    Batal Edit
                  </button>
                )}
              </div>

              {/* Cover Photo Upload with Live Preview */}
              <div className="bg-[#F6F7F5] border border-neutral-200 p-4 rounded-xl space-y-2.5">
                <label className="text-xs font-bold text-[#141715] flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-crimson-800" /> Foto Sampul (Cover) Berita
                </label>
                <div className="flex items-center gap-3.5">
                  <img
                    src={articleForm.coverUrl || "/images/pahlawan/default-placeholder.svg"}
                    alt="Preview Cover Berita"
                    className="w-20 h-14 object-cover rounded-lg border border-neutral-200 bg-white shrink-0"
                  />
                  <div className="flex-1 space-y-1.5 text-xs">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          uploadFile(f, "media", (url) =>
                            setArticleForm((prev) => ({ ...prev, coverUrl: url }))
                          );
                        }
                      }}
                      className="w-full text-xs"
                    />
                    {uploading && <span className="text-crimson-800 font-semibold">Mengunggah foto...</span>}
                  </div>
                </div>
                <input
                  value={articleForm.coverUrl}
                  onChange={(e) => setArticleForm({ ...articleForm, coverUrl: e.target.value })}
                  placeholder="Atau tempel URL foto cover..."
                  className="w-full px-3 py-1.5 text-xs bg-white border border-neutral-200 rounded-lg"
                />
              </div>

              <input
                required
                value={articleForm.judul}
                onChange={(e) => setArticleForm({ ...articleForm, judul: e.target.value })}
                placeholder="Judul Artikel / Berita"
                className={inputCls}
              />

              <div className="grid grid-cols-2 gap-3">
                <select
                  value={articleForm.kategori}
                  onChange={(e) => setArticleForm({ ...articleForm, kategori: e.target.value })}
                  className={inputCls}
                >
                  <option value="Berita">Berita</option>
                  <option value="Cerita Sejarah">Cerita Sejarah</option>
                  <option value="Liputan Khusus">Liputan Khusus</option>
                  <option value="Opini">Opini</option>
                </select>
                <input
                  value={articleForm.penulis}
                  onChange={(e) => setArticleForm({ ...articleForm, penulis: e.target.value })}
                  placeholder="Nama Penulis"
                  className={inputCls}
                />
              </div>

              <input
                value={articleForm.ringkasan}
                onChange={(e) => setArticleForm({ ...articleForm, ringkasan: e.target.value })}
                placeholder="Ringkasan singkat (lead)"
                className={inputCls}
              />

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-700 block">
                  Isi Artikel / Cerita Sejarah (Bisa atur rata kiri/tengah/kanan, tebal, miring, &amp; font)
                </label>
                <RichTextEditor
                  value={articleForm.konten}
                  onChange={(html) => setArticleForm({ ...articleForm, konten: html })}
                  placeholder="Tulis isi artikel atau cerita sejarah lengkap di sini..."
                  minHeightClass="min-h-[240px]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#141715] hover:bg-crimson-800 text-white text-xs font-bold rounded-full transition-colors"
              >
                {articleForm.id ? "Simpan Perubahan Artikel" : "Terbitkan Artikel Baru"}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {articles.map((a) => (
                <div
                  key={a.id}
                  className="bg-white border border-neutral-200/80 p-4 rounded-2xl flex items-center justify-between gap-4 shadow-sm hover:border-crimson-800/30 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={a.coverUrl || "/images/pahlawan/default-placeholder.svg"}
                      alt={a.judul}
                      className="w-16 h-14 object-cover rounded-xl shrink-0 bg-neutral-100"
                    />
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-crimson-800">
                        {a.kategori} &bull; {a.waktuBacaMenit} mnt &bull; {a.penulis}
                      </span>
                      <h3 className="font-bold text-sm text-[#141715] line-clamp-1 mt-0.5">{a.judul}</h3>
                      <p className="text-xs text-neutral-500 line-clamp-1">{a.ringkasan}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setArticleForm({
                          id: a.id,
                          judul: a.judul,
                          kategori: a.kategori,
                          penulis: a.penulis,
                          ringkasan: a.ringkasan,
                          konten: a.konten,
                          coverUrl: a.coverUrl,
                          featured: a.featured,
                        })
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#F6F7F5] hover:bg-[#141715] hover:text-white text-[#141715] text-xs font-semibold rounded-full transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/articles?id=${a.id}`, { method: "DELETE" });
                        notify("Artikel dihapus.");
                        loadAllData();
                      }}
                      className="p-2 text-crimson-700 hover:bg-crimson-100 rounded-full transition-colors"
                      aria-label="Hapus artikel"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === TAB 3: ARSIP HYBRID (FULL EDIT + EMAIL LEADS) === */}
        {tab === "archives" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={saveArchive}
                className="lg:col-span-5 bg-white border border-neutral-200/80 p-6 rounded-2xl space-y-4 shadow-sm h-fit"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-sans text-lg font-bold text-[#141715]">
                    {archiveForm.id ? "Edit Arsip Digital" : "Unggah Arsip Digital Hybrid"}
                  </h2>
                  {archiveForm.id > 0 && (
                    <button
                      type="button"
                      onClick={() => setArchiveForm(EMPTY_ARCHIVE)}
                      className="text-xs font-semibold text-crimson-800 hover:underline"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>

                <input
                  required
                  value={archiveForm.judul}
                  onChange={(e) => setArchiveForm({ ...archiveForm, judul: e.target.value })}
                  placeholder="Judul Dokumen Arsip"
                  className={inputCls}
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={archiveForm.mode}
                    onChange={(e) =>
                      setArchiveForm({
                        ...archiveForm,
                        mode: e.target.value as "terbuka" | "eksklusif",
                      })
                    }
                    className={inputCls}
                  >
                    <option value="terbuka">Terbuka (Email + Unduh)</option>
                    <option value="eksklusif">Eksklusif (View-Only)</option>
                  </select>
                  <input
                    value={archiveForm.tahunDokumen}
                    onChange={(e) => setArchiveForm({ ...archiveForm, tahunDokumen: e.target.value })}
                    placeholder="Tahun Dokumen"
                    className={inputCls}
                  />
                </div>
                <textarea
                  rows={2}
                  value={archiveForm.deskripsi}
                  onChange={(e) => setArchiveForm({ ...archiveForm, deskripsi: e.target.value })}
                  placeholder="Deskripsi ringkas arsip"
                  className={inputCls}
                />
                {archiveForm.mode === "terbuka" ? (
                  <div className="bg-[#F6F7F5] p-3.5 rounded-xl border border-neutral-200 space-y-2">
                    <label className="block text-xs font-bold text-[#141715]">
                      Upload File Arsip Terbuka (PDF/TXT/DOCX)
                    </label>
                    <input
                      type="file"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          uploadFile(f, "archives", (url) =>
                            setArchiveForm((prev) => ({ ...prev, fileUrl: url }))
                          );
                        }
                      }}
                      className="text-xs w-full"
                    />
                    <input
                      value={archiveForm.fileUrl}
                      onChange={(e) => setArchiveForm({ ...archiveForm, fileUrl: e.target.value })}
                      placeholder="URL File Arsip"
                      className="w-full px-3 py-1.5 text-xs bg-white border border-neutral-200 rounded-lg"
                    />
                  </div>
                ) : (
                  <textarea
                    rows={5}
                    value={archiveForm.previewText}
                    onChange={(e) => setArchiveForm({ ...archiveForm, previewText: e.target.value })}
                    placeholder="Isi naskah Eksklusif View-Only (pisahkan antar halaman dengan baris berisi ---)"
                    className={inputCls}
                  />
                )}
                <button
                  type="submit"
                  className="w-full py-3 bg-[#141715] hover:bg-crimson-800 text-white text-xs font-bold rounded-full transition-colors"
                >
                  {archiveForm.id ? "Simpan Perubahan Arsip" : "Simpan Arsip Digital"}
                </button>
              </form>

              <div className="lg:col-span-7 space-y-3">
                {archives.map((ar) => (
                  <div
                    key={ar.id}
                    className="bg-white border border-neutral-200/80 p-4 rounded-2xl flex items-center justify-between gap-4 shadow-sm"
                  >
                    <div className="min-w-0">
                      <span
                        className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                          ar.mode === "terbuka"
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-crimson-100 text-crimson-900"
                        }`}
                      >
                        {ar.mode}
                      </span>
                      <h3 className="font-bold text-sm text-[#141715] mt-1">{ar.judul}</h3>
                      <div className="text-xs text-neutral-500">
                        {ar.tahunDokumen} &bull; {ar.downloadsCount} unduhan
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setArchiveForm({
                            id: ar.id,
                            judul: ar.judul,
                            kategori: ar.kategori,
                            tahunDokumen: ar.tahunDokumen,
                            sumber: ar.sumber,
                            mode: ar.mode,
                            deskripsi: ar.deskripsi,
                            fileUrl: ar.fileUrl,
                            previewText: ar.previewPages.join("\n---\n"),
                          })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#F6F7F5] hover:bg-[#141715] hover:text-white text-[#141715] text-xs font-semibold rounded-full transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/archives?id=${ar.id}`, { method: "DELETE" });
                          notify("Arsip dihapus.");
                          loadAllData();
                        }}
                        className="p-2 text-crimson-700 hover:bg-crimson-100 rounded-full"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-neutral-200/80 rounded-2xl p-6 space-y-3 shadow-sm">
              <h3 className="font-bold text-base text-[#141715]">
                Riwayat Email Pengunduh Arsip Terbuka ({downloads.length})
              </h3>
              {downloads.length === 0 ? (
                <p className="text-xs text-neutral-500">Belum ada pengunduh arsip terbuka.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#F6F7F5] text-neutral-600">
                      <tr>
                        <th className="p-3 rounded-l-lg">Email</th>
                        <th className="p-3">Nama</th>
                        <th className="p-3">Instansi</th>
                        <th className="p-3 rounded-r-lg">Dokumen</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {downloads.map((d) => (
                        <tr key={d.id}>
                          <td className="p-3 font-mono">{d.email}</td>
                          <td className="p-3">{d.nama || "-"}</td>
                          <td className="p-3">{d.instansi || "-"}</td>
                          <td className="p-3">{d.archiveTitle}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* === TAB 4: TOKO SEJARAH (FULL EDIT + UPLOAD FOTO PRODUK) === */}
        {tab === "products" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={saveProduct}
              className="lg:col-span-5 bg-white border border-neutral-200/80 p-6 rounded-2xl space-y-4 shadow-sm h-fit"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-sans text-lg font-bold text-[#141715]">
                  {productForm.id ? "Edit Produk Toko Sejarah" : "Tambah Produk Baru"}
                </h2>
                {productForm.id > 0 && (
                  <button
                    type="button"
                    onClick={() => setProductForm(EMPTY_PRODUCT)}
                    className="text-xs font-semibold text-crimson-800 hover:underline"
                  >
                    Batal Edit
                  </button>
                )}
              </div>

              {/* Product Cover Upload */}
              <div className="bg-[#F6F7F5] border border-neutral-200 p-4 rounded-xl space-y-2">
                <label className="text-xs font-bold text-[#141715] flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-crimson-800" /> Foto Cover Produk
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={productForm.coverUrl || "/images/pahlawan/default-placeholder.svg"}
                    alt="Preview Produk"
                    className="w-16 h-14 object-cover rounded-lg border bg-white shrink-0"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        uploadFile(f, "media", (url) =>
                          setProductForm((prev) => ({ ...prev, coverUrl: url }))
                        );
                      }
                    }}
                    className="w-full text-xs"
                  />
                </div>
              </div>

              <input
                required
                value={productForm.nama}
                onChange={(e) => setProductForm({ ...productForm, nama: e.target.value })}
                placeholder="Nama Produk"
                className={inputCls}
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={productForm.kategori}
                  onChange={(e) => setProductForm({ ...productForm, kategori: e.target.value })}
                  className={inputCls}
                >
                  <option value="E-Book">E-Book</option>
                  <option value="Modul Ajar">Modul Ajar</option>
                  <option value="Poster Infografis">Poster Infografis</option>
                  <option value="Bundel Sekolah">Bundel Sekolah</option>
                </select>
                <input
                  required
                  type="number"
                  value={productForm.harga}
                  onChange={(e) => setProductForm({ ...productForm, harga: e.target.value })}
                  placeholder="Harga (Rp)"
                  className={inputCls}
                />
              </div>
              <textarea
                rows={3}
                value={productForm.deskripsi}
                onChange={(e) => setProductForm({ ...productForm, deskripsi: e.target.value })}
                placeholder="Deskripsi produk"
                className={inputCls}
              />
              <textarea
                rows={3}
                value={productForm.fitur}
                onChange={(e) => setProductForm({ ...productForm, fitur: e.target.value })}
                placeholder="Daftar keunggulan produk (1 baris per poin)"
                className={inputCls}
              />
              <input
                value={productForm.whatsappNumber}
                onChange={(e) => setProductForm({ ...productForm, whatsappNumber: e.target.value })}
                placeholder="Nomor WhatsApp (628...)"
                className={inputCls}
              />
              <input
                value={productForm.paymentLink}
                onChange={(e) => setProductForm({ ...productForm, paymentLink: e.target.value })}
                placeholder="Payment Link (opsional)"
                className={inputCls}
              />
              <button
                type="submit"
                className="w-full py-3 bg-[#141715] hover:bg-crimson-800 text-white text-xs font-bold rounded-full transition-colors"
              >
                {productForm.id ? "Simpan Perubahan Produk" : "Simpan Produk Baru"}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="bg-white border border-neutral-200/80 p-4 rounded-2xl flex items-center justify-between gap-4 shadow-sm"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={p.coverUrl || "/images/pahlawan/default-placeholder.svg"}
                      alt={p.nama}
                      className="w-16 h-14 object-cover rounded-xl shrink-0 bg-neutral-100"
                    />
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-crimson-800">
                        {p.kategori} &bull; {p.badge}
                      </span>
                      <h3 className="font-bold text-sm text-[#141715] truncate">{p.nama}</h3>
                      <div className="text-sm font-bold text-emerald-700">{formatRupiah(p.harga)}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setProductForm({
                          id: p.id,
                          nama: p.nama,
                          kategori: p.kategori,
                          harga: String(p.harga),
                          hargaCoret: p.hargaCoret ? String(p.hargaCoret) : "",
                          badge: p.badge,
                          deskripsi: p.deskripsi,
                          fitur: p.fitur.join("\n"),
                          coverUrl: p.coverUrl,
                          whatsappNumber: p.whatsappNumber,
                          paymentLink: p.paymentLink,
                        })
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#F6F7F5] hover:bg-[#141715] hover:text-white text-[#141715] text-xs font-semibold rounded-full transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/products?id=${p.id}`, { method: "DELETE" });
                        notify("Produk dihapus.");
                        loadAllData();
                      }}
                      className="p-2 text-crimson-700 hover:bg-crimson-100 rounded-full"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === TAB 4B: KELOLA KUIS (TAMBAH / EDIT / HAPUS SOAL) === */}
        {tab === "quiz" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={saveQuizQuestion}
              className="lg:col-span-5 bg-white border border-neutral-200/80 rounded-2xl p-6 space-y-3.5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-sans text-xl font-bold text-[#141715]">
                  {quizForm.id ? "Edit Soal Kuis" : "Tambah Soal Kuis Baru"}
                </h2>
                {quizForm.id ? (
                  <button
                    type="button"
                    onClick={() => setQuizForm(EMPTY_QUIZ)}
                    className="text-xs font-semibold text-crimson-700 hover:underline"
                  >
                    Batal Edit
                  </button>
                ) : null}
              </div>

              <div className="bg-joy-greenLight/70 border border-joy-green/40 rounded-xl p-3 text-xs text-navy-800 font-medium">
                <strong>Mode Hybrid Otomatis:</strong> Soal aktif yang kamu buat di sini akan
                langsung muncul di halaman <code>/kuis</code> (dan otomatis dilengkapi soal acak
                dari database Pahlawan sampai total 10 soal).
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-neutral-700">Pertanyaan Kuis *</label>
                <textarea
                  required
                  rows={3}
                  value={quizForm.prompt}
                  onChange={(e) => setQuizForm({ ...quizForm, prompt: e.target.value })}
                  placeholder="Contoh: Siapakah Pahlawan Nasional yang dijuluki Bapak Pendidikan Nasional?"
                  className={inputCls}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-neutral-700">
                  Kutipan Tambahan (Opsional)
                </label>
                <input
                  value={quizForm.quoteText}
                  onChange={(e) => setQuizForm({ ...quizForm, quoteText: e.target.value })}
                  placeholder="Isi jika soal berbentuk tebak kutipan..."
                  className={inputCls}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-neutral-700">
                  Gambar Soal (Opsional)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    value={quizForm.imageUrl}
                    onChange={(e) => setQuizForm({ ...quizForm, imageUrl: e.target.value })}
                    placeholder="URL gambar / upload foto pahlawan..."
                    className={inputCls}
                  />
                  <label className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2.5 bg-[#F6F7F5] hover:bg-neutral-200 border border-neutral-300 rounded-xl text-xs font-bold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        await uploadFile(file, "media", (url) =>
                          setQuizForm((prev) => ({ ...prev, imageUrl: url }))
                        );
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  required
                  value={quizForm.optionA}
                  onChange={(e) => setQuizForm({ ...quizForm, optionA: e.target.value })}
                  placeholder="Pilihan A *"
                  className={inputCls}
                />
                <input
                  required
                  value={quizForm.optionB}
                  onChange={(e) => setQuizForm({ ...quizForm, optionB: e.target.value })}
                  placeholder="Pilihan B *"
                  className={inputCls}
                />
                <input
                  required
                  value={quizForm.optionC}
                  onChange={(e) => setQuizForm({ ...quizForm, optionC: e.target.value })}
                  placeholder="Pilihan C *"
                  className={inputCls}
                />
                <input
                  required
                  value={quizForm.optionD}
                  onChange={(e) => setQuizForm({ ...quizForm, optionD: e.target.value })}
                  placeholder="Pilihan D *"
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-2 gap-3 items-center">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-neutral-700">Jawaban Benar</label>
                  <select
                    value={quizForm.correctOption}
                    onChange={(e) =>
                      setQuizForm({
                        ...quizForm,
                        correctOption: e.target.value as "A" | "B" | "C" | "D",
                      })
                    }
                    className={inputCls}
                  >
                    <option value="A">Pilihan A</option>
                    <option value="B">Pilihan B</option>
                    <option value="C">Pilihan C</option>
                    <option value="D">Pilihan D</option>
                  </select>
                </div>
                <label className="flex items-center gap-2 text-xs font-bold text-neutral-700 pt-5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={quizForm.isActive}
                    onChange={(e) => setQuizForm({ ...quizForm, isActive: e.target.checked })}
                    className="w-4 h-4 accent-emerald-600"
                  />
                  Aktif tampil di Kuis
                </label>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-neutral-700">
                  Penjelasan Setelah Menjawab
                </label>
                <textarea
                  rows={2}
                  value={quizForm.explanation}
                  onChange={(e) => setQuizForm({ ...quizForm, explanation: e.target.value })}
                  placeholder="Penjelasan singkat biar anak makin paham..."
                  className={inputCls}
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#141715] hover:bg-crimson-800 text-white text-xs font-bold rounded-full transition-colors"
              >
                {quizForm.id ? "Simpan Perubahan Soal" : "Tambah Soal Kuis"}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {quizQuestions.length === 0 ? (
                <div className="bg-white border border-dashed border-neutral-300 rounded-2xl p-10 text-center space-y-2">
                  <Gamepad2 className="w-8 h-8 text-neutral-400 mx-auto" />
                  <p className="font-bold text-neutral-700 text-sm">
                    Belum ada soal kuis buatan sendiri.
                  </p>
                  <p className="text-xs text-neutral-500">
                    Tambahkan pertanyaan di form kiri, atau biarkan kuis otomatis mengambil soal
                    acak dari 235 Pahlawan Nasional!
                  </p>
                </div>
              ) : (
                quizQuestions.map((q, idx) => (
                  <div
                    key={q.id}
                    className="bg-white border border-neutral-200/80 rounded-2xl p-4 flex items-start justify-between gap-4 shadow-sm"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                        <span className="px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-700">
                          Soal #{idx + 1}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full ${
                            q.isActive
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-neutral-200 text-neutral-600"
                          }`}
                        >
                          {q.isActive ? "Aktif" : "Nonaktif"}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
                          Jawaban: {q.correctOption}
                        </span>
                      </div>
                      <h3 className="font-bold text-sm text-[#141715]">{q.prompt}</h3>
                      <div className="grid grid-cols-2 gap-1 text-xs text-neutral-600">
                        <div>
                          <strong>A.</strong> {q.optionA}
                        </div>
                        <div>
                          <strong>B.</strong> {q.optionB}
                        </div>
                        <div>
                          <strong>C.</strong> {q.optionC}
                        </div>
                        <div>
                          <strong>D.</strong> {q.optionD}
                        </div>
                      </div>
                      {q.explanation && (
                        <p className="text-xs text-neutral-500 italic">
                          Penjelasan: {q.explanation}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setQuizForm({
                            id: q.id,
                            prompt: q.prompt,
                            imageUrl: q.imageUrl,
                            quoteText: q.quoteText,
                            optionA: q.optionA,
                            optionB: q.optionB,
                            optionC: q.optionC,
                            optionD: q.optionD,
                            correctOption: q.correctOption,
                            explanation: q.explanation,
                            isActive: q.isActive,
                          })
                        }
                        className="p-2 text-neutral-700 hover:bg-neutral-100 rounded-full"
                        title="Edit Soal"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm("Hapus soal kuis ini?")) return;
                          await fetch(`/api/admin/quiz?id=${q.id}`, { method: "DELETE" });
                          notify("Soal kuis dihapus.");
                          loadAllData();
                        }}
                        className="p-2 text-crimson-700 hover:bg-crimson-100 rounded-full"
                        title="Hapus Soal"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* === TAB 5: EDITOR TAMPILAN BERANDA, LOGO & FOOTER LENGKAP === */}
        {tab === "settings" && settings && (
          <form onSubmit={saveSettings} className="space-y-6 max-w-5xl">
            <div className="bg-white border border-neutral-200/80 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-100 pb-4">
                <div>
                  <h2 className="font-sans text-2xl font-bold text-[#141715]">
                    Editor Lengkap Beranda, Logo &amp; Tampilan
                  </h2>
                  <p className="text-xs text-neutral-500 mt-1">
                    Semua teks dan gambar utama di halaman Beranda bisa diubah langsung dari sini
                    tanpa menyentuh kode sama sekali.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="shrink-0 px-6 py-2.5 bg-[#141715] hover:bg-crimson-800 text-white text-xs font-bold rounded-full transition-colors"
                >
                  {savingSettings ? "Menyimpan..." : "Simpan Semua Perubahan"}
                </button>
              </div>

              {/* 1. Branding & Logo */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-widest text-crimson-800">
                  1. Logo &amp; Identitas Website (Navbar &amp; Footer)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-[#F6F7F5] border border-neutral-200 p-4 rounded-xl flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl bg-crimson-800 text-white flex items-center justify-center overflow-hidden shrink-0">
                      {settings.logoUrl ? (
                        <img
                          src={settings.logoUrl}
                          alt="Logo Situs"
                          className="w-full h-full object-contain bg-white p-1"
                        />
                      ) : (
                        <BookOpen className="w-7 h-7" />
                      )}
                    </div>
                    <div className="space-y-1.5 text-xs flex-1">
                      <label className="font-bold text-[#141715] block">Upload Logo Custom (PNG/SVG)</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            uploadFile(f, "branding", (url) =>
                              setSettings((prev) => (prev ? { ...prev, logoUrl: url } : prev))
                            );
                          }
                        }}
                        className="text-xs w-full"
                      />
                      {settings.logoUrl && (
                        <button
                          type="button"
                          onClick={() => setSettings({ ...settings, logoUrl: "" })}
                          className="text-crimson-800 underline text-[11px]"
                        >
                          Reset ke ikon bawaan
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Hero Background Image Upload */}
                  <div className="bg-[#F6F7F5] border border-neutral-200 p-4 rounded-xl flex items-center gap-4">
                    <div className="w-20 h-16 rounded-xl bg-[#111714] text-neutral-400 flex items-center justify-center overflow-hidden shrink-0">
                      {settings.heroBgImageUrl ? (
                        <img
                          src={settings.heroBgImageUrl}
                          alt="Hero BG"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="w-6 h-6" />
                      )}
                    </div>
                    <div className="space-y-1.5 text-xs flex-1">
                      <label className="font-bold text-[#141715] block">
                        Upload Foto Latar Hero Beranda (Opsional)
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            uploadFile(f, "media", (url) =>
                              setSettings((prev) => (prev ? { ...prev, heroBgImageUrl: url } : prev))
                            );
                          }
                        }}
                        className="text-xs w-full"
                      />
                      {settings.heroBgImageUrl && (
                        <button
                          type="button"
                          onClick={() => setSettings({ ...settings, heroBgImageUrl: "" })}
                          className="text-crimson-800 underline text-[11px]"
                        >
                          Gunakan foto pahlawan otomatis
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="font-semibold block mb-1">Nama Situs (Kata 1)</label>
                    <input
                      value={settings.siteName}
                      onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Nama Situs (Kata Aksen Merah)</label>
                    <input
                      value={settings.siteAccent}
                      onChange={(e) => setSettings({ ...settings, siteAccent: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Subjudul / Tagline Logo</label>
                    <input
                      value={settings.siteTagline}
                      onChange={(e) => setSettings({ ...settings, siteTagline: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              {/* 2. Hero Beranda */}
              <div className="space-y-3 pt-5 border-t border-neutral-100 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-widest text-crimson-800">
                  2. Bagian Hero (Sampul Atas Beranda)
                </h3>
                <div>
                  <label className="font-semibold block mb-1">Badge Pill Emas (Atas Judul)</label>
                  <input
                    value={settings.heroBadge}
                    onChange={(e) => setSettings({ ...settings, heroBadge: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-semibold block mb-1">Judul Hero (Awal)</label>
                    <input
                      value={settings.heroTitlePrefix}
                      onChange={(e) => setSettings({ ...settings, heroTitlePrefix: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Judul Hero (Warna Emas)</label>
                    <input
                      value={settings.heroTitleAccent}
                      onChange={(e) => setSettings({ ...settings, heroTitleAccent: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Judul Hero (Akhir)</label>
                    <input
                      value={settings.heroTitleSuffix}
                      onChange={(e) => setSettings({ ...settings, heroTitleSuffix: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Paragraf Narasi Hero</label>
                  <textarea
                    rows={3}
                    value={settings.heroDescription}
                    onChange={(e) => setSettings({ ...settings, heroDescription: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold block mb-1">Teks Tombol Utama (Emas)</label>
                    <input
                      value={settings.heroPrimaryCta}
                      onChange={(e) => setSettings({ ...settings, heroPrimaryCta: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Teks Tombol Sekunder</label>
                    <input
                      value={settings.heroSecondaryCta}
                      onChange={(e) => setSettings({ ...settings, heroSecondaryCta: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              {/* 3. Bagian Tentang & Bento */}
              <div className="space-y-3 pt-5 border-t border-neutral-100 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-widest text-crimson-800">
                  3. Bagian Tentang &amp; Kartu Bento
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-semibold block mb-1">Label Kecil Kiri</label>
                    <input
                      value={settings.aboutLabel}
                      onChange={(e) => setSettings({ ...settings, aboutLabel: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-semibold block mb-1">Judul Besar Statement Tentang</label>
                    <input
                      value={settings.aboutTitle}
                      onChange={(e) => setSettings({ ...settings, aboutTitle: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold block mb-1">Judul Kartu Bento Info</label>
                    <input
                      value={settings.bentoInfoTitle}
                      onChange={(e) => setSettings({ ...settings, bentoInfoTitle: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Deskripsi Kartu Bento Info</label>
                    <input
                      value={settings.bentoInfoDesc}
                      onChange={(e) => setSettings({ ...settings, bentoInfoDesc: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              {/* 4. Pilar, Komitmen & Visi */}
              <div className="space-y-3 pt-5 border-t border-neutral-100 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-widest text-crimson-800">
                  4. Bagian Keunggulan, Pita Komitmen Gelap &amp; Visi
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold block mb-1">Judul Seksi Keunggulan</label>
                    <input
                      value={settings.pillarsTitle}
                      onChange={(e) => setSettings({ ...settings, pillarsTitle: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Subjudul Seksi Keunggulan</label>
                    <input
                      value={settings.pillarsSubtitle}
                      onChange={(e) => setSettings({ ...settings, pillarsSubtitle: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Judul Pita Statistik Gelap</label>
                    <input
                      value={settings.commitmentTitle}
                      onChange={(e) => setSettings({ ...settings, commitmentTitle: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Deskripsi Pita Statistik Gelap</label>
                    <input
                      value={settings.commitmentDesc}
                      onChange={(e) => setSettings({ ...settings, commitmentDesc: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Teks Kotak Visi (Sisi Kiri Gelap)</label>
                  <textarea
                    rows={2}
                    value={settings.visionTitle}
                    onChange={(e) => setSettings({ ...settings, visionTitle: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              {/* 5. CTA Bawah & Footer */}
              <div className="space-y-3 pt-5 border-t border-neutral-100 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-widest text-crimson-800">
                  5. Banner Ajakan Bawah (CTA) &amp; Footer
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold block mb-1">Judul Banner CTA Bawah</label>
                    <input
                      value={settings.ctaTitle}
                      onChange={(e) => setSettings({ ...settings, ctaTitle: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Deskripsi Banner CTA Bawah</label>
                    <input
                      value={settings.ctaDesc}
                      onChange={(e) => setSettings({ ...settings, ctaDesc: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Deskripsi Singkat Footer</label>
                  <textarea
                    rows={2}
                    value={settings.footerDescription}
                    onChange={(e) => setSettings({ ...settings, footerDescription: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold block mb-1">Email Redaksi</label>
                    <input
                      value={settings.contactEmail}
                      onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Lokasi / Kota</label>
                    <input
                      value={settings.contactLocation}
                      onChange={(e) => setSettings({ ...settings, contactLocation: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-7 py-3 bg-[#141715] hover:bg-crimson-800 text-white text-xs font-bold rounded-full transition-colors shadow-md"
                >
                  {savingSettings ? "Menyimpan..." : "Simpan Semua Pengaturan Beranda"}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* === MODAL EDIT / ADD PAHLAWAN === */}
      {editingHero && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={saveHero}
            className="bg-white border border-neutral-200 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-4 relative shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setEditingHero(null)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#F6F7F5] hover:bg-neutral-200 flex items-center justify-center text-neutral-600"
            >
              <X className="w-4 h-4" />
            </button>

            <h2 className="font-sans text-xl font-bold text-[#141715] pr-8">
              {editingHero.id ? `Edit Pahlawan: ${editingHero.nama}` : "Tambah Pahlawan Nasional Baru"}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Nama Lengkap *</label>
                <input
                  required
                  value={editingHero.nama || ""}
                  onChange={(e) => setEditingHero({ ...editingHero, nama: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Julukan / Epithet</label>
                <input
                  value={editingHero.julukan || ""}
                  onChange={(e) => setEditingHero({ ...editingHero, julukan: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Provinsi</label>
                <input
                  value={editingHero.provinsi || ""}
                  onChange={(e) => setEditingHero({ ...editingHero, provinsi: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">No. SK &amp; Tahun SK</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={editingHero.noSk || ""}
                    onChange={(e) => setEditingHero({ ...editingHero, noSk: e.target.value })}
                    placeholder="No SK"
                    className={inputCls}
                  />
                  <input
                    type="number"
                    value={editingHero.tahunSk || ""}
                    onChange={(e) =>
                      setEditingHero({ ...editingHero, tahunSk: Number(e.target.value) || null })
                    }
                    placeholder="Tahun"
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold block mb-1">Tempat &amp; Tanggal Lahir</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={editingHero.tempatLahir || ""}
                    onChange={(e) => setEditingHero({ ...editingHero, tempatLahir: e.target.value })}
                    placeholder="Tempat lahir"
                    className={inputCls}
                  />
                  <input
                    value={editingHero.tanggalLahir || ""}
                    onChange={(e) => setEditingHero({ ...editingHero, tanggalLahir: e.target.value })}
                    placeholder="Tanggal lahir"
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold block mb-1">Tempat &amp; Tanggal Wafat</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={editingHero.tempatWafat || ""}
                    onChange={(e) => setEditingHero({ ...editingHero, tempatWafat: e.target.value })}
                    placeholder="Tempat wafat"
                    className={inputCls}
                  />
                  <input
                    value={editingHero.tanggalWafat || ""}
                    onChange={(e) => setEditingHero({ ...editingHero, tanggalWafat: e.target.value })}
                    placeholder="Tanggal wafat"
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold block mb-1">Nama Makam</label>
                <input
                  value={editingHero.namaMakam || ""}
                  onChange={(e) => setEditingHero({ ...editingHero, namaMakam: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Alamat Makam</label>
                <input
                  value={editingHero.alamatMakam || ""}
                  onChange={(e) => setEditingHero({ ...editingHero, alamatMakam: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>

            {/* Photo Upload */}
            <div className="bg-[#F6F7F5] p-4 rounded-xl border border-neutral-200 space-y-2 text-xs">
              <label className="font-bold flex items-center gap-1.5 text-[#141715]">
                <Upload className="w-3.5 h-3.5 text-crimson-800" /> Upload Foto Potret Pahlawan
              </label>
              <div className="flex items-center gap-3.5">
                <img
                  src={editingHero.fotoUrl || "/images/pahlawan/default-placeholder.svg"}
                  alt="Preview"
                  className="w-12 h-14 object-cover object-top rounded-lg border bg-white"
                />
                <div className="flex-1 space-y-1">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        uploadFile(f, "pahlawan", (url) =>
                          setEditingHero((prev) => (prev ? { ...prev, fotoUrl: url } : prev))
                        );
                      }
                    }}
                    className="w-full"
                  />
                  {uploading && <span className="text-crimson-800 font-semibold">Mengunggah foto...</span>}
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <label className="font-semibold block">Kutipan Bersejarah (Quote)</label>
              <textarea
                rows={2}
                value={editingHero.quote || ""}
                onChange={(e) => setEditingHero({ ...editingHero, quote: e.target.value })}
                className={inputCls}
              />
              <label className="font-semibold block">
                Riwayat Perjuangan / Kisah Pahlawan (Bisa atur rata kiri/tengah/kanan, tebal, miring, &amp; font)
              </label>
              <RichTextEditor
                value={editingHero.biografi || ""}
                onChange={(html) => setEditingHero({ ...editingHero, biografi: html })}
                placeholder="Tulis kisah perjuangan pahlawan di sini..."
                minHeightClass="min-h-[200px]"
              />
            </div>

            {/* PRIVATE INTERNAL SECTION */}
            <div className="bg-crimson-100/40 border border-crimson-800/25 p-4 rounded-xl space-y-2.5 text-xs">
              <div className="font-bold text-crimson-900 uppercase tracking-wider flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> Data Internal Petugas Makam (Tidak Tampil ke Publik)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  value={editingHero.petugasMakam || ""}
                  onChange={(e) => setEditingHero({ ...editingHero, petugasMakam: e.target.value })}
                  placeholder="Nama Petugas Makam"
                  className="px-3 py-2 bg-white border border-crimson-800/20 rounded-xl"
                />
                <input
                  value={editingHero.kontakPetugas || ""}
                  onChange={(e) => setEditingHero({ ...editingHero, kontakPetugas: e.target.value })}
                  placeholder="Kontak Petugas"
                  className="px-3 py-2 bg-white border border-crimson-800/20 rounded-xl"
                />
                <input
                  value={editingHero.sumberPetugas || ""}
                  onChange={(e) => setEditingHero({ ...editingHero, sumberPetugas: e.target.value })}
                  placeholder="Sumber Petugas"
                  className="px-3 py-2 bg-white border border-crimson-800/20 rounded-xl"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingHero(null)}
                className="px-5 py-2.5 text-xs font-semibold border border-neutral-200 rounded-full hover:bg-neutral-100"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 text-xs font-bold bg-[#141715] hover:bg-crimson-800 text-white rounded-full transition-colors"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
