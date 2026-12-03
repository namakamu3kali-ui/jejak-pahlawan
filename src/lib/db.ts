import path from "node:path";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import type { ArchiveDownloadLog, ArchiveItem, Article, CustomQuizQuestion, HeroAdmin, HeroPublic, ShopProduct, SiteSettings } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const SOURCE_DB_PATH = path.join(DATA_DIR, "pustaka-pahlawan.db");
const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DB_PATH = IS_SERVERLESS ? "/tmp/pustaka-pahlawan.db" : SOURCE_DB_PATH;

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;
  if (IS_SERVERLESS) {
    if (!fs.existsSync(DB_PATH) && fs.existsSync(SOURCE_DB_PATH)) {
      fs.copyFileSync(SOURCE_DB_PATH, DB_PATH);
    }
  } else if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  initSchema(db);
  dbInstance = db;
  return db;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS heroes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      no INTEGER NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      nama TEXT NOT NULL,
      julukan TEXT DEFAULT '',
      provinsi TEXT DEFAULT '',
      no_sk TEXT DEFAULT '',
      tanggal_sk TEXT DEFAULT '',
      tahun_sk INTEGER,
      tempat_lahir TEXT DEFAULT '',
      tanggal_lahir TEXT DEFAULT '',
      tempat_wafat TEXT DEFAULT '',
      tanggal_wafat TEXT DEFAULT '',
      nama_makam TEXT DEFAULT '',
      alamat_makam TEXT DEFAULT '',
      tautan_maps TEXT DEFAULT '',
      foto_url TEXT DEFAULT '/images/pahlawan/default-placeholder.svg',
      has_photo INTEGER DEFAULT 0,
      quote TEXT DEFAULT '',
      biografi TEXT DEFAULT '',
      petugas_makam TEXT DEFAULT '',
      kontak_petugas TEXT DEFAULT '',
      sumber_petugas TEXT DEFAULT '',
      catatan_internal TEXT DEFAULT '',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_heroes_provinsi ON heroes(provinsi);
    CREATE INDEX IF NOT EXISTS idx_heroes_tahun_sk ON heroes(tahun_sk);
    CREATE INDEX IF NOT EXISTS idx_heroes_slug ON heroes(slug);

    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      judul TEXT NOT NULL,
      ringkasan TEXT DEFAULT '',
      konten TEXT NOT NULL,
      kategori TEXT DEFAULT 'Cerita Sejarah',
      penulis TEXT DEFAULT 'Redaksi Jejak Pahlawan',
      cover_url TEXT DEFAULT '',
      waktu_baca_menit INTEGER DEFAULT 5,
      published_at TEXT DEFAULT CURRENT_TIMESTAMP,
      featured INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS archives (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      judul TEXT NOT NULL,
      deskripsi TEXT DEFAULT '',
      kategori TEXT DEFAULT 'Dokumen Sejarah',
      tahun_dokumen TEXT DEFAULT '',
      sumber TEXT DEFAULT '',
      mode TEXT NOT NULL CHECK(mode IN ('terbuka', 'eksklusif')),
      file_url TEXT DEFAULT '',
      halaman_jumlah INTEGER DEFAULT 1,
      preview_pages TEXT DEFAULT '[]',
      cover_color TEXT DEFAULT '#7A1C28',
      downloads_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS archive_downloads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      archive_id INTEGER NOT NULL,
      email TEXT NOT NULL,
      nama TEXT DEFAULT '',
      instansi TEXT DEFAULT '',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (archive_id) REFERENCES archives(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      nama TEXT NOT NULL,
      kategori TEXT DEFAULT 'E-Book',
      harga INTEGER NOT NULL,
      harga_coret INTEGER,
      deskripsi TEXT DEFAULT '',
      fitur TEXT DEFAULT '[]',
      badge TEXT DEFAULT '',
      cover_url TEXT DEFAULT '',
      whatsapp_number TEXT DEFAULT '6281234567890',
      payment_link TEXT DEFAULT '',
      stok_tersedia INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS quiz_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      prompt TEXT NOT NULL,
      image_url TEXT DEFAULT '',
      quote_text TEXT DEFAULT '',
      option_a TEXT NOT NULL,
      option_b TEXT NOT NULL,
      option_c TEXT NOT NULL,
      option_d TEXT NOT NULL,
      correct_option TEXT NOT NULL DEFAULT 'A',
      explanation TEXT DEFAULT '',
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

// EXPLICIT PUBLIC COLUMN LIST — NEVER includes petugas_makam, kontak_petugas, sumber_petugas, catatan_internal
const PUBLIC_HERO_SQL = `
  id, no, slug, nama, julukan, provinsi, no_sk, tanggal_sk, tahun_sk,
  tempat_lahir, tanggal_lahir, tempat_wafat, tanggal_wafat,
  nama_makam, alamat_makam, tautan_maps, foto_url, has_photo,
  quote, biografi, updated_at
`;

const ADMIN_HERO_SQL = `
  ${PUBLIC_HERO_SQL},
  petugas_makam, kontak_petugas, sumber_petugas, catatan_internal
`;

type RawRow = Record<string, unknown>;

function mapHeroPublic(row: RawRow): HeroPublic {
  return {
    id: Number(row.id),
    no: Number(row.no),
    slug: String(row.slug ?? ""),
    nama: String(row.nama ?? ""),
    julukan: String(row.julukan ?? ""),
    provinsi: String(row.provinsi ?? ""),
    noSk: String(row.no_sk ?? ""),
    tanggalSk: String(row.tanggal_sk ?? ""),
    tahunSk: row.tahun_sk !== null && row.tahun_sk !== undefined ? Number(row.tahun_sk) : null,
    tempatLahir: String(row.tempat_lahir ?? ""),
    tanggalLahir: String(row.tanggal_lahir ?? ""),
    tempatWafat: String(row.tempat_wafat ?? ""),
    tanggalWafat: String(row.tanggal_wafat ?? ""),
    namaMakam: String(row.nama_makam ?? ""),
    alamatMakam: String(row.alamat_makam ?? ""),
    tautanMaps: String(row.tautan_maps ?? ""),
    fotoUrl: String(row.foto_url || "/images/pahlawan/default-placeholder.svg"),
    hasPhoto: Boolean(row.has_photo),
    quote: String(row.quote ?? ""),
    biografi: String(row.biografi ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

function mapHeroAdmin(row: RawRow): HeroAdmin {
  return {
    ...mapHeroPublic(row),
    petugasMakam: String(row.petugas_makam ?? ""),
    kontakPetugas: String(row.kontak_petugas ?? ""),
    sumberPetugas: String(row.sumber_petugas ?? ""),
    catatanInternal: String(row.catatan_internal ?? ""),
  };
}

function mapArticle(row: RawRow): Article {
  return {
    id: Number(row.id),
    slug: String(row.slug ?? ""),
    judul: String(row.judul ?? ""),
    ringkasan: String(row.ringkasan ?? ""),
    konten: String(row.konten ?? ""),
    kategori: (String(row.kategori || "Cerita Sejarah")) as Article["kategori"],
    penulis: String(row.penulis ?? ""),
    coverUrl: String(row.cover_url ?? ""),
    waktuBacaMenit: Number(row.waktu_baca_menit || 5),
    publishedAt: String(row.published_at ?? ""),
    featured: Boolean(row.featured),
  };
}

function mapArchive(row: RawRow, includeFileForExclusive = false): ArchiveItem {
  const mode = String(row.mode) === "eksklusif" ? "eksklusif" : "terbuka";
  let pages: string[] = [];
  try {
    pages = JSON.parse(String(row.preview_pages || "[]"));
  } catch {
    pages = [];
  }
  return {
    id: Number(row.id),
    slug: String(row.slug ?? ""),
    judul: String(row.judul ?? ""),
    deskripsi: String(row.deskripsi ?? ""),
    kategori: String(row.kategori ?? ""),
    tahunDokumen: String(row.tahun_dokumen ?? ""),
    sumber: String(row.sumber ?? ""),
    mode,
    // For eksklusif archives, never expose fileUrl to public callers
    fileUrl: mode === "terbuka" || includeFileForExclusive ? String(row.file_url ?? "") : "",
    halamanJumlah: Number(row.halaman_jumlah || 1),
    previewPages: pages,
    coverColor: String(row.cover_color || "#7A1C28"),
    downloadsCount: Number(row.downloads_count || 0),
    createdAt: String(row.created_at ?? ""),
  };
}

function mapProduct(row: RawRow): ShopProduct {
  let fitur: string[] = [];
  try {
    fitur = JSON.parse(String(row.fitur || "[]"));
  } catch {
    fitur = [];
  }
  return {
    id: Number(row.id),
    slug: String(row.slug ?? ""),
    nama: String(row.nama ?? ""),
    kategori: String(row.kategori || "E-Book") as ShopProduct["kategori"],
    harga: Number(row.harga || 0),
    hargaCoret: row.harga_coret !== null && row.harga_coret !== undefined ? Number(row.harga_coret) : null,
    deskripsi: String(row.deskripsi ?? ""),
    fitur,
    badge: String(row.badge ?? ""),
    coverUrl: String(row.cover_url ?? ""),
    whatsappNumber: String(row.whatsapp_number || "6281234567890"),
    paymentLink: String(row.payment_link ?? ""),
    stokTersedia: Boolean(row.stok_tersedia),
  };
}

// === PUBLIC HERO QUERIES ===
export function getPublicHeroes(params?: {
  q?: string;
  provinsi?: string;
  era?: string;
  limit?: number;
  offset?: number;
}): { items: HeroPublic[]; total: number } {
  const db = getDb();
  const where: string[] = [];
  const args: (string | number)[] = [];

  if (params?.q && params.q.trim()) {
    const like = `%${params.q.trim()}%`;
    where.push("(nama LIKE ? OR provinsi LIKE ? OR julukan LIKE ? OR quote LIKE ? OR nama_makam LIKE ?)");
    args.push(like, like, like, like, like);
  }
  if (params?.provinsi && params.provinsi !== "ALL") {
    where.push("provinsi = ?");
    args.push(params.provinsi);
  }
  if (params?.era && params.era !== "ALL") {
    if (params.era === "1959-1969") where.push("tahun_sk BETWEEN 1959 AND 1969");
    else if (params.era === "1970-1989") where.push("tahun_sk BETWEEN 1970 AND 1989");
    else if (params.era === "1990-2009") where.push("tahun_sk BETWEEN 1990 AND 2009");
    else if (params.era === "2010-2026") where.push("tahun_sk >= 2010");
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const countRow = db.prepare(`SELECT COUNT(*) as total FROM heroes ${whereSql}`).get(...args) as RawRow;
  const total = Number(countRow?.total || 0);

  let sql = `SELECT ${PUBLIC_HERO_SQL} FROM heroes ${whereSql} ORDER BY no ASC`;
  const queryArgs = [...args];
  if (params?.limit) {
    sql += " LIMIT ? OFFSET ?";
    queryArgs.push(params.limit, params.offset || 0);
  }
  const rows = db.prepare(sql).all(...queryArgs) as RawRow[];
  return { items: rows.map(mapHeroPublic), total };
}

export function getPublicHeroBySlug(slug: string): HeroPublic | null {
  const db = getDb();
  const row = db.prepare(`SELECT ${PUBLIC_HERO_SQL} FROM heroes WHERE slug = ?`).get(slug) as RawRow | undefined;
  return row ? mapHeroPublic(row) : null;
}

export function getPublicProvinces(): string[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT DISTINCT provinsi FROM heroes WHERE provinsi != '' ORDER BY provinsi ASC")
    .all() as RawRow[];
  return rows.map((r) => String(r.provinsi));
}

export function getFeaturedHeroes(limit = 6): HeroPublic[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT ${PUBLIC_HERO_SQL} FROM heroes WHERE has_photo = 1 AND quote != '' ORDER BY RANDOM()`
    )
    .all() as RawRow[];

  const mapped = rows.map(mapHeroPublic);
  const picked: HeroPublic[] = [];
  const seenProvinces = new Set<string>();
  const extras: HeroPublic[] = [];

  for (const hero of mapped) {
    const prov = (hero.provinsi || "").trim().toUpperCase();
    if (prov && !seenProvinces.has(prov)) {
      seenProvinces.add(prov);
      picked.push(hero);
      if (picked.length >= limit) break;
    } else {
      extras.push(hero);
    }
  }

  if (picked.length < limit) {
    for (const hero of extras) {
      picked.push(hero);
      if (picked.length >= limit) break;
    }
  }

  return picked;
}

export function getRandomPublicHero(): HeroPublic | null {
  const db = getDb();
  const row = db.prepare(`SELECT ${PUBLIC_HERO_SQL} FROM heroes ORDER BY RANDOM() LIMIT 1`).get() as RawRow | undefined;
  return row ? mapHeroPublic(row) : null;
}

const MONTHS_ID = [
  "januari", "februari", "maret", "april", "mei", "juni",
  "juli", "agustus", "september", "oktober", "november", "desember",
];

export function getOnThisDayHeroes(date = new Date()): {
  dateLabel: string;
  exactMatches: Array<{ hero: HeroPublic; eventType: "Kelahiran" | "Wafat" | "Penganugerahan SK"; dateText: string }>;
  monthMatches: Array<{ hero: HeroPublic; eventType: "Kelahiran" | "Wafat" | "Penganugerahan SK"; dateText: string }>;
} {
  const db = getDb();
  const day = date.getDate();
  const monthIdx = date.getMonth();
  const monthName = MONTHS_ID[monthIdx];
  const monthNum = String(monthIdx + 1).padStart(2, "0");
  const dayPad = String(day).padStart(2, "0");

  const rows = db.prepare(`SELECT ${PUBLIC_HERO_SQL} FROM heroes`).all() as RawRow[];
  const exactMatches: Array<{ hero: HeroPublic; eventType: "Kelahiran" | "Wafat" | "Penganugerahan SK"; dateText: string }> = [];
  const monthMatches: Array<{ hero: HeroPublic; eventType: "Kelahiran" | "Wafat" | "Penganugerahan SK"; dateText: string }> = [];

  const exactRegex = new RegExp(`(^|\\D)0?${day}\\s+${monthName}`, "i");
  const slashExactRegex = new RegExp(`^0?${day}/${monthNum}/`);
  const monthRegex = new RegExp(`\\b${monthName}\\b|/${monthNum}/`, "i");

  for (const r of rows) {
    const hero = mapHeroPublic(r);
    const checks: Array<{ field: string; type: "Kelahiran" | "Wafat" | "Penganugerahan SK" }> = [
      { field: hero.tanggalLahir, type: "Kelahiran" },
      { field: hero.tanggalWafat, type: "Wafat" },
      { field: hero.tanggalSk, type: "Penganugerahan SK" },
    ];
    let matchedExact = false;
    for (const c of checks) {
      if (!c.field) continue;
      if (exactRegex.test(c.field) || slashExactRegex.test(c.field)) {
        exactMatches.push({ hero, eventType: c.type, dateText: c.field });
        matchedExact = true;
        break;
      }
    }
    if (!matchedExact) {
      for (const c of checks) {
        if (c.field && monthRegex.test(c.field)) {
          monthMatches.push({ hero, eventType: c.type, dateText: c.field });
          break;
        }
      }
    }
  }

  const monthCap = monthName.charAt(0).toUpperCase() + monthName.slice(1);
  return {
    dateLabel: `${dayPad} ${monthCap}`,
    exactMatches: exactMatches.slice(0, 6),
    monthMatches: monthMatches.slice(0, 6),
  };
}

// === ADMIN HERO QUERIES (INCLUDES INTERNAL PETUGAS MAKAM) ===
export function getAdminHeroes(q?: string): HeroAdmin[] {
  const db = getDb();
  if (q && q.trim()) {
    const like = `%${q.trim()}%`;
    const rows = db
      .prepare(
        `SELECT ${ADMIN_HERO_SQL} FROM heroes WHERE nama LIKE ? OR provinsi LIKE ? OR petugas_makam LIKE ? OR nama_makam LIKE ? ORDER BY no ASC`
      )
      .all(like, like, like, like) as RawRow[];
    return rows.map(mapHeroAdmin);
  }
  const rows = db.prepare(`SELECT ${ADMIN_HERO_SQL} FROM heroes ORDER BY no ASC`).all() as RawRow[];
  return rows.map(mapHeroAdmin);
}

// === ARTICLES ===
export function getArticles(kategori?: string): Article[] {
  const db = getDb();
  if (kategori && kategori !== "ALL") {
    const rows = db
      .prepare("SELECT * FROM articles WHERE kategori = ? ORDER BY published_at DESC")
      .all(kategori) as RawRow[];
    return rows.map(mapArticle);
  }
  const rows = db.prepare("SELECT * FROM articles ORDER BY featured DESC, published_at DESC").all() as RawRow[];
  return rows.map(mapArticle);
}

export function getArticleBySlug(slug: string): Article | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM articles WHERE slug = ?").get(slug) as RawRow | undefined;
  return row ? mapArticle(row) : null;
}

// === ARCHIVES ===
export function getArchives(mode?: string, includeFileForExclusive = false): ArchiveItem[] {
  const db = getDb();
  if (mode && (mode === "terbuka" || mode === "eksklusif")) {
    const rows = db
      .prepare("SELECT * FROM archives WHERE mode = ? ORDER BY created_at DESC")
      .all(mode) as RawRow[];
    return rows.map((r) => mapArchive(r, includeFileForExclusive));
  }
  const rows = db.prepare("SELECT * FROM archives ORDER BY created_at DESC").all() as RawRow[];
  return rows.map((r) => mapArchive(r, includeFileForExclusive));
}

export function getArchiveDownloads(): ArchiveDownloadLog[] {
  const db = getDb();
  const rows = db
    .prepare(`
      SELECT d.id, d.archive_id, a.judul as archive_title, d.email, d.nama, d.instansi, d.created_at
      FROM archive_downloads d
      JOIN archives a ON a.id = d.archive_id
      ORDER BY d.created_at DESC
      LIMIT 100
    `)
    .all() as RawRow[];
  return rows.map((r) => ({
    id: Number(r.id),
    archiveId: Number(r.archive_id),
    archiveTitle: String(r.archive_title ?? ""),
    email: String(r.email ?? ""),
    nama: String(r.nama ?? ""),
    instansi: String(r.instansi ?? ""),
    createdAt: String(r.created_at ?? ""),
  }));
}

// === PRODUCTS ===
export function getProducts(kategori?: string): ShopProduct[] {
  const db = getDb();
  if (kategori && kategori !== "ALL") {
    const rows = db
      .prepare("SELECT * FROM products WHERE kategori = ? ORDER BY id ASC")
      .all(kategori) as RawRow[];
    return rows.map(mapProduct);
  }
  const rows = db.prepare("SELECT * FROM products ORDER BY id ASC").all() as RawRow[];
  return rows.map(mapProduct);
}

export function getDashboardStats() {
  const db = getDb();
  const heroesTotal = Number((db.prepare("SELECT COUNT(*) as c FROM heroes").get() as RawRow)?.c || 0);
  const heroesWithPhoto = Number((db.prepare("SELECT COUNT(*) as c FROM heroes WHERE has_photo = 1").get() as RawRow)?.c || 0);
  const heroesWithPetugas = Number((db.prepare("SELECT COUNT(*) as c FROM heroes WHERE petugas_makam != ''").get() as RawRow)?.c || 0);
  const articlesTotal = Number((db.prepare("SELECT COUNT(*) as c FROM articles").get() as RawRow)?.c || 0);
  const archivesTotal = Number((db.prepare("SELECT COUNT(*) as c FROM archives").get() as RawRow)?.c || 0);
  const downloadsTotal = Number((db.prepare("SELECT COUNT(*) as c FROM archive_downloads").get() as RawRow)?.c || 0);
  const productsTotal = Number((db.prepare("SELECT COUNT(*) as c FROM products").get() as RawRow)?.c || 0);
  return {
    heroesTotal,
    heroesWithPhoto,
    heroesWithPetugas,
    articlesTotal,
    archivesTotal,
    downloadsTotal,
    productsTotal,
  };
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: "JEJAK",
  siteAccent: "PAHLAWAN",
  siteTagline: "Majalah & Pustaka Sejarah RI",
  logoUrl: "",
  heroBgImageUrl: "",
  heroBadge: "Ensiklopedia Editorial Sejarah Nasional",
  heroTitlePrefix: "Menyalakan Kembali Api",
  heroTitleAccent: "Kepahlawanan",
  heroTitleSuffix: "Nusantara",
  heroDescription:
    "Jelajahi arsip terkurasi Pahlawan Nasional Republik Indonesia—dari potret bersejarah, kutipan abadi, peta situs ziarah makam, hingga cerita sejarah mendalam dan modul ajar Kurikulum Merdeka.",
  heroPrimaryCta: "Jelajahi Pahlawan Nasional",
  heroSecondaryCta: "Main Kuis Tebak Pahlawan",
  aboutLabel: "Tentang Jejak Pahlawan",
  aboutTitle:
    "Menghadirkan ensiklopedia sejarah nasional yang akurat, visual, dan siap dijadikan rujukan belajar generasi masa depan.",
  bentoInfoTitle: "Basis Data Resmi SK Presiden",
  bentoInfoDesc:
    "Dilengkapi nomor & tanggal Keputusan Presiden, lokasi makam wisata sejarah, serta fitur salin sitasi otomatis APA/MLA untuk pelajar dan mahasiswa.",
  pillarsTitle: "Mengapa Belajar di Jejak Pahlawan?",
  pillarsSubtitle:
    "Dirancang khusus untuk pelajar, guru Kurikulum Merdeka, peneliti, dan masyarakat umum dengan standar kurasi arsip yang rapi.",
  commitmentTitle: "Komitmen pada Pelestarian Sejarah Bangsa",
  commitmentDesc:
    "Kami mendigitalkan arsip potret, kutipan perjuangan, dan referensi pendidikan agar nilai kepahlawanan tetap relevan dan mudah diakses dari Sabang sampai Merauke.",
  visionTitle:
    "Menjadi pusat edukasi kepahlawanan paling tepercaya untuk menumbuhkan rasa bangga dan kritis generasi Indonesia.",
  ctaTitle: "Mari Jelajahi Sejarah Bersama Jejak Pahlawan",
  ctaDesc:
    "Uji wawasanmu lewat Kuis Tebak Pahlawan Nasional atau mulai telusuri kisah para pendiri dan pejuang bangsa sekarang juga.",
  footerDescription:
    "Ruang literasi sejarah modern yang menghimpun biografi, kutipan asli, situs wisata sejarah makam, dan arsip digital Pahlawan Nasional Republik Indonesia untuk pelajar, pendidik, peneliti, dan masyarakat luas.",
  contactEmail: "redaksi@jejakpahlawan.id",
  contactLocation: "Jakarta, Indonesia",
};

export function getSiteSettings(): SiteSettings {
  const db = getDb();
  const rows = db.prepare("SELECT key, value FROM site_settings").all() as RawRow[];
  const merged: Record<string, string> = { ...DEFAULT_SITE_SETTINGS };
  for (const r of rows) {
    const k = String(r.key);
    if (k in merged) {
      merged[k] = String(r.value);
    }
  }
  return merged as unknown as SiteSettings;
}

export function updateSiteSettings(partial: Partial<SiteSettings>): SiteSettings {
  const db = getDb();
  const upsert = db.prepare(`
    INSERT INTO site_settings (key, value, updated_at)
    VALUES (?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
  `);
  const allowedKeys = Object.keys(DEFAULT_SITE_SETTINGS) as (keyof SiteSettings)[];
  db.exec("BEGIN");
  for (const key of allowedKeys) {
    if (partial[key] !== undefined) {
      upsert.run(key, String(partial[key]));
    }
  }
  db.exec("COMMIT");
  return getSiteSettings();
}

// === CUSTOM QUIZ QUESTIONS ===
export function getCustomQuizQuestions(onlyActive = false): CustomQuizQuestion[] {
  const db = getDb();
  const sql = onlyActive
    ? "SELECT * FROM quiz_questions WHERE is_active = 1 ORDER BY id DESC"
    : "SELECT * FROM quiz_questions ORDER BY id DESC";
  const rows = db.prepare(sql).all() as RawRow[];
  return rows.map((r) => ({
    id: Number(r.id),
    prompt: String(r.prompt ?? ""),
    imageUrl: String(r.image_url ?? ""),
    quoteText: String(r.quote_text ?? ""),
    optionA: String(r.option_a ?? ""),
    optionB: String(r.option_b ?? ""),
    optionC: String(r.option_c ?? ""),
    optionD: String(r.option_d ?? ""),
    correctOption: (["A", "B", "C", "D"].includes(String(r.correct_option))
      ? String(r.correct_option)
      : "A") as "A" | "B" | "C" | "D",
    explanation: String(r.explanation ?? ""),
    isActive: Boolean(r.is_active),
    createdAt: String(r.created_at ?? ""),
  }));
}


