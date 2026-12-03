import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data");
const DB_PATH = path.join(DATA_DIR, "pustaka-pahlawan.db");
const MERGED_JSON = path.join(DATA_DIR, "heroes_merged.json");

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

if (!fs.existsSync(MERGED_JSON)) {
  console.error("ERROR: data/heroes_merged.json not found! Run python scripts/extract_and_merge.py first.");
  process.exit(1);
}

const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");

// Ensure schema exists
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
`);

// 1. Seed 235 Heroes
const heroes = JSON.parse(fs.readFileSync(MERGED_JSON, "utf8"));
const upsertHero = db.prepare(`
  INSERT INTO heroes (
    no, slug, nama, julukan, provinsi, no_sk, tanggal_sk, tahun_sk,
    tempat_lahir, tanggal_lahir, tempat_wafat, tanggal_wafat,
    nama_makam, alamat_makam, tautan_maps, foto_url, has_photo, quote, biografi,
    petugas_makam, kontak_petugas, sumber_petugas, catatan_internal
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(slug) DO UPDATE SET
    no = excluded.no,
    nama = excluded.nama,
    julukan = CASE WHEN heroes.julukan = '' THEN excluded.julukan ELSE heroes.julukan END,
    provinsi = excluded.provinsi,
    no_sk = excluded.no_sk,
    tanggal_sk = excluded.tanggal_sk,
    tahun_sk = excluded.tahun_sk,
    tanggal_lahir = CASE WHEN heroes.tanggal_lahir = '' THEN excluded.tanggal_lahir ELSE heroes.tanggal_lahir END,
    tanggal_wafat = CASE WHEN heroes.tanggal_wafat = '' THEN excluded.tanggal_wafat ELSE heroes.tanggal_wafat END,
    nama_makam = excluded.nama_makam,
    alamat_makam = excluded.alamat_makam,
    foto_url = excluded.foto_url,
    has_photo = excluded.has_photo,
    quote = CASE WHEN heroes.quote = '' THEN excluded.quote ELSE heroes.quote END,
    petugas_makam = excluded.petugas_makam,
    kontak_petugas = excluded.kontak_petugas,
    sumber_petugas = excluded.sumber_petugas
`);

db.exec("BEGIN");
for (const h of heroes) {
  upsertHero.run(
    h.no,
    h.slug,
    h.nama,
    h.julukan || "",
    h.provinsi || "",
    h.noSk || "",
    h.tanggalSk || "",
    h.tahunSk ?? null,
    h.tempatLahir || "",
    h.tanggalLahir || "",
    h.tempatWafat || "",
    h.tanggalWafat || "",
    h.namaMakam || "",
    h.alamatMakam || "",
    h.tautanMaps || "",
    h.fotoUrl || "/images/pahlawan/default-placeholder.svg",
    h.hasPhoto ? 1 : 0,
    h.quote || "",
    h.biografi || "",
    h.petugasMakam || "",
    h.kontakPetugas || "",
    h.sumberPetugas || "",
    h.catatanInternal || ""
  );
}
db.exec("COMMIT");
console.log(`Seeded ${heroes.length} heroes into SQLite.`);

// 2. Seed Default Admin
const existingAdmin = db.prepare("SELECT id FROM admins WHERE email = ?").get("admin@jejakpahlawan.id");
if (!existingAdmin) {
  db.prepare("INSERT INTO admins (email, name, password_hash) VALUES (?, ?, ?)").run(
    "admin@jejakpahlawan.id",
    "Kurator Utama",
    hashPassword("Merdeka1945!")
  );
  console.log("Seeded default admin: admin@jejakpahlawan.id / Merdeka1945!");
}

// 3. Seed Editorial Articles
const articles = [
  {
    slug: "jejak-diplomasi-maritim-deklarasi-djuanda-1957",
    judul: "Menjahit Lautan Nusantara: Bagaimana Ir. H. Djuanda Mengubah Peta Indonesia Selamanya",
    ringkasan: "Sebelum 13 Desember 1957, laut di antara pulau-pulau Indonesia adalah perairan internasional. Inilah kisah diplomasi brilian yang menyatukan tanah dan air kita.",
    kategori: "Cerita Sejarah",
    penulis: "Dr. Raka Prawira",
    cover_url: "/images/pahlawan/ir-h-djuanda-kartawijaya.jpg",
    waktu_baca_menit: 7,
    published_at: "2026-11-20",
    featured: 1,
    konten: `Pada penghujung tahun 1957, Republik Indonesia yang baru berusia dua belas tahun menghadapi ancaman serius terhadap kedaulatan wilayahnya. Berdasarkan warisan hukum kolonial Territoriale Zeeën en Maritieme Kringen Ordonnantie 1939, lebar laut teritorial Indonesia hanya tiga mil dari garis pantai setiap pulau.

Artinya, Laut Jawa, Laut Flores, hingga Laut Banda berstatus laut bebas. Kapal perang asing dapat melintas bebas tepat di jantung Nusantara tanpa perlu meminta izin kepada pemerintah di Jakarta.

Di tengah situasi genting itu, Perdana Menteri Ir. H. Djuanda Kartawijaya bersama pakar hukum laut Prof. Mochtar Kusumaatmadja merumuskan sebuah terobosan geopolitik yang kelak mengguncang hukum internasional: Deklarasi Djuanda pada 13 Desember 1957.

Deklarasi tersebut menegaskan bahwa segala perairan di sekitar, di antara, dan yang menghubungkan pulau-pulau yang termasuk daratan Negara Republik Indonesia adalah bagian yang wajar dari wilayah daratan negara. Laut bukan lagi pemisah, melainkan pemersatu.

Perjuangan diplomatik ini tidak berhenti pada selembar pengumuman. Selama dua puluh lima tahun penuh, para diplomat Indonesia memperjuangkan konsep Negara Kepulauan (Archipelagic State) di forum Perserikatan Bangsa-Bangsa hingga akhirnya diakui secara resmi dalam UNCLOS 1982. Berkat visi Djuanda, luas wilayah Indonesia bertambah lebih dari dua kali lipat secara damai — tanpa sebutir peluru pun ditembakkan.`,
  },
  {
    slug: "ismail-marzuki-dan-melodi-revolusi-di-udara-jakarta",
    judul: "Ketika Nada Menjadi Senjata: Kisah Ismail Marzuki Menggubah Lagu Perjuangan di Tengah Blokade",
    ringkasan: "Di balik suara merdu 'Rayuan Pulau Kelapa' dan 'Halo-Halo Bandung', tersimpan kisah perlawanan kultural seorang komponis yang menolak tunduk pada radio kolonial.",
    kategori: "Cerita Sejarah",
    penulis: "Nadia Kusuma",
    cover_url: "/images/pahlawan/ismail-marzuki.jpg",
    waktu_baca_menit: 6,
    published_at: "2026-11-18",
    featured: 1,
    konten: `Tidak semua pertempuran mempertahankan kemerdekaan berlangsung dengan bambu runcing dan senapan. Di ruang siaran Radio Republik Indonesia (RRI) dan sudut-sudut kampung Kwitang, Jakarta, Ismail Marzuki bertempur dengan partitur, biola, dan lirik puitis yang membakar semangat rakyat.

Ketika pasukan Sekutu dan NICA kembali menduduki Jakarta pada 1946 dan mengambil alih studio radio, Ismail Marzuki memilih hengkang. Ia menolak bekerja sama dengan lembaga penyiaran kolonial meskipun diiming-imingi bayaran tinggi di tengah kondisi ekonomi yang serba sulit.

Lagu-lagunya seperti "Gugur Bunga", "Selendang Sutra", dan "Sepasang Mata Bola" menjadi catatan harian emosional rakyat Indonesia selama masa revolusi fisik. Setiap baris syairnya merekam kerinduan para pejuang di garis depan, duka keluarga yang ditinggalkan, sekaligus keyakinan teguh bahwa kemerdekaan harus dipertahankan.

Pada tahun 2004, melalui Keppres No. 089/TK/2004, negara menganugerahkan gelar Pahlawan Nasional kepada sang komponis — pengakuan bahwa seni dan kebudayaan adalah pilar sejati kedaulatan bangsa.`,
  },
  {
    slug: "digitalisasi-235-arsip-pahlawan-nasional-untuk-generasi-z",
    judul: "Gerakan Digitalisasi Arsip 235 Pahlawan Nasional: Membawa Sejarah dari Lemari Tua ke Layar Pelajar",
    ringkasan: "Kolaborasi sejarawan, arsiparis, dan pengembang teknologi membuka akses ensiklopedia visual Pahlawan Nasional yang akurat, dapat disitasi, dan ramah pelajar.",
    kategori: "Berita",
    penulis: "Redaksi Jejak Pahlawan",
    cover_url: "/images/pahlawan/mohammad-hoesni-thamrin.jpg",
    waktu_baca_menit: 4,
    published_at: "2026-11-24",
    featured: 0,
    konten: `Upaya pelestarian memori kolektif bangsa memasuki babak baru. Sepanjang tahun ini, berbagai komunitas sejarah dan lembaga pendidikan mendorong digitalisasi data biografi, potret historis, kutipan, serta peta situs makam 235 Pahlawan Nasional Republik Indonesia.

Selama ini, informasi mengenai Pahlawan Nasional kerap tersebar di berbagai dokumen terpisah, bahkan sebagian tokoh dari daerah belum banyak dikenal oleh generasi muda. Dengan integrasi basis data SK Presiden, potret resolusi tinggi, dan fitur sitasi otomatis APA/MLA, siswa SMP, SMA, hingga mahasiswa kini memiliki rujukan kredibel untuk tugas ilmiah maupun proyek Penguatan Profil Pelajar Pancasila (P5).

Selain aspek edukasi, pemetaan lokasi makam pahlawan secara terbuka juga diharapkan mendorong wisata ziarah sejarah (heritage tourism) yang tertib, bermartabat, dan berdampak ekonomi bagi masyarakat sekitar situs bersejarah.`,
  },
  {
    slug: "raden-dewi-sartika-sekolah-istri-pendopo-bandung",
    judul: "Ruang Kelas Pertama di Pendopo Bandung: Revolusi Pendidikan Perempuan Raden Dewi Sartika",
    ringkasan: "Pada 16 Januari 1904, hanya dengan dua puluh murid dan beberapa papan tulis sederhana, Dewi Sartika merintis Sakola Istri yang mengubah nasib perempuan Sunda.",
    kategori: "Cerita Sejarah",
    penulis: "Siti Rahmawati",
    cover_url: "/images/pahlawan/raden-dewi-sartika.jpg",
    waktu_baca_menit: 5,
    published_at: "2026-11-14",
    featured: 0,
    konten: `Di awal abad ke-20, akses pendidikan formal bagi perempuan pribumi nyaris tertutup rapat. Namun di Bandung, seorang perempuan muda bernama Raden Dewi Sartika meyakini satu prinsip sederhana: kemajuan suatu bangsa mustahil tercapai jika para perempuannya dibiarkan dalam ketidaktahuan.

Berbekal dukungan Bupati Bandung R.A.A. Martanegara, pada 16 Januari 1904 Dewi Sartika membuka Sakola Istri di ruang pendopo Kabupaten Bandung. Kurikulumnya melampaui zamannya — memadukan baca-tulis, berhitung, bahasa, keterampilan rumah tangga, hingga kemandirian ekonomi.

Dalam enam tahun, sekolah ini berkembang pesat dan berganti nama menjadi Sakola Kautamaan Istri, melahirkan cabang-cabang di berbagai kabupaten di Jawa Barat. Semangatnya menginspirasi gerakan pendidikan perempuan di seluruh Hindia Belanda.`,
  },
  {
    slug: "wisata-ziarah-sejarah-mengenal-tmpn-kalibata-dan-makam-pahlawan",
    judul: "Panduan Wisata Edukasi Sejarah: Mengunjungi Pusara Para Pahlawan dengan Etika dan Makna",
    ringkasan: "Dari TMPN Utama Kalibata hingga TPU Karet Bivak dan Astana Anyar Bandung, begini cara menjadikan ziarah makam pahlawan sebagai ruang belajar sejarah yang hidup.",
    kategori: "Liputan Khusus",
    penulis: "Bagas Prakoso",
    cover_url: "/images/pahlawan/jenderal-soedirman.jpg",
    waktu_baca_menit: 5,
    published_at: "2026-11-10",
    featured: 0,
    konten: `Mengunjungi makam pahlawan bukan sekadar ritual tahunan setiap 10 November. Bagi pelajar dan masyarakat umum, situs pemakaman pahlawan menyimpan lapisan narasi sejarah yang tak tergantikan oleh buku teks.

Di TPU Karet Bivak Jakarta, misalnya, bersemayam Mohammad Hoesni Thamrin, Ismail Marzuki, hingga Bapak Perfilman Nasional H. Usmar Ismail. Sementara di Yogyakarta, TMPN Kusumanegara menjadi tempat peristirahatan terakhir Panglima Besar Jenderal Soedirman.

Agar kunjungan edukasi berjalan bermakna, pengunjung dianjurkan mempelajari biografi singkat tokoh sebelum tiba, menjaga ketenangan area makam, tidak merusak prasasti, serta mendokumentasikan refleksi sejarah sebagai bahan diskusi kelas.`,
  },
  {
    slug: "mengapa-belajar-sejarah-butuh-kutipan-primer-dan-arsip",
    judul: "Opini: Mengapa Generasi Digital Membutuhkan Akses Langsung ke Arsip Primer Sejarah",
    ringkasan: "Di era banjir informasi dan potongan video pendek, arsip primer dan sitasi terverifikasi adalah benteng utama melawan disinformasi sejarah.",
    kategori: "Opini",
    penulis: "Prof. Hendra Wijaya",
    cover_url: "/images/pahlawan/ra-kartini.jpg",
    waktu_baca_menit: 4,
    published_at: "2026-11-05",
    featured: 0,
    konten: `Media sosial telah membangkitkan kembali minat anak muda terhadap sejarah Indonesia, tetapi sekaligus membawa tantangan baru: kutipan palsu yang dicatut atas nama pahlawan serta narasi ahistoris yang viral tanpa verifikasi.

Di sinilah pentingnya repositori arsip digital hybrid. Dokumen edukatif dasar perlu dibuka seluas-luasnya sebagai arsip terbuka bagi guru dan pelajar, sementara manuskrip langka dan koleksi kurasi khusus tetap dijaga integritasnya melalui mode baca terkendali dengan watermark digital.

Ketika pelajar terbiasa memeriksa nomor SK, tahun peristiwa, dan menyalin sitasi ilmiah secara tepat, mereka tidak hanya menghafal masa lalu — mereka belajar berpikir kritis sebagai warga negara.`,
  },
];

const upsertArticle = db.prepare(`
  INSERT INTO articles (slug, judul, ringkasan, konten, kategori, penulis, cover_url, waktu_baca_menit, published_at, featured)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(slug) DO NOTHING
`);

for (const a of articles) {
  upsertArticle.run(
    a.slug,
    a.judul,
    a.ringkasan,
    a.konten,
    a.kategori,
    a.penulis,
    a.cover_url,
    a.waktu_baca_menit,
    a.published_at,
    a.featured
  );
}
console.log(`Seeded ${articles.length} editorial articles.`);

// 4. Seed Hybrid Digital Archives (3 Terbuka + 3 Eksklusif)
const archives = [
  {
    slug: "modul-kronologi-235-pahlawan-nasional",
    judul: "Modul Ringkas: Kronologi & Periodisasi 235 Pahlawan Nasional RI",
    deskripsi: "Ringkasan terstruktur periodisasi perjuangan dari era kerajaan hingga konsolidasi kemerdekaan, lengkap dengan dasar hukum UU No. 20 Tahun 2009.",
    kategori: "Modul Edukasi",
    tahun_dokumen: "2026",
    sumber: "Redaksi Jejak Pahlawan",
    mode: "terbuka",
    file_url: "/archives/modul-kronologi-235-pahlawan.txt",
    halaman_jumlah: 12,
    preview_pages: JSON.stringify([]),
    cover_color: "#7A1C28",
  },
  {
    slug: "lks-kurikulum-merdeka-keteladanan-pahlawan",
    judul: "Lembar Kerja Siswa (LKS) Kurikulum Merdeka: Keteladanan Pahlawan Lintas Provinsi",
    deskripsi: "Siap cetak untuk guru Sejarah & PPKn jenjang SMP/SMA. Dilengkapi rubrik penilaian proyek P5 dan panduan sitasi APA/MLA.",
    kategori: "Perangkat Ajar",
    tahun_dokumen: "2026",
    sumber: "Tim Kurikulum Sejarah",
    mode: "terbuka",
    file_url: "/archives/lks-kurikulum-merdeka-pahlawan.txt",
    halaman_jumlah: 8,
    preview_pages: JSON.stringify([]),
    cover_color: "#2C4A3E",
  },
  {
    slug: "antologi-50-kutipan-abadi-pahlawan-indonesia",
    judul: "Antologi 50 Kutipan Abadi Pahlawan Nasional Indonesia",
    deskripsi: "Kumpulan kutipan terverifikasi dari para pendiri bangsa dan pahlawan daerah untuk bahan pidato Hari Pahlawan, mading sekolah, dan literasi.",
    kategori: "Antologi",
    tahun_dokumen: "1900–2025",
    sumber: "Kompilasi Arsip Visual 216 Pahlawan",
    mode: "terbuka",
    file_url: "/archives/antologi-kutipan-pahlawan.txt",
    halaman_jumlah: 15,
    preview_pages: JSON.stringify([]),
    cover_color: "#8C6520",
  },
  {
    slug: "manuskrip-pidato-volksraad-mh-thamrin-1938",
    judul: "Transkrip Kurasi: Pidato Pembelaan Kampung & Keadilan M.H. Thamrin di Volksraad",
    deskripsi: "Naskah eksklusif hasil transkripsi & anotasi sejarawan mengenai kritik tajam Mohammad Hoesni Thamrin terhadap kebijakan kolonial di Batavia.",
    kategori: "Manuskrip Langka",
    tahun_dokumen: "1938",
    sumber: "Koleksi Kurasi Eksklusif Jejak Pahlawan",
    mode: "eksklusif",
    file_url: "",
    halaman_jumlah: 3,
    cover_color: "#4A1525",
    preview_pages: JSON.stringify([
      "HALAMAN 1 — CATATAN KURATOR & KONTEKS VOLKSRAAD 1938\n\nMohammad Hoesni Thamrin merupakan figur sentral Fraksi Nasional di Volksraad (Dewan Rakyat Hindia Belanda). Dalam sidang anggaran tahun 1938, Thamrin mengangkat ketimpangan fasilitas sanitasi, saluran air, dan jalan antara kawasan permukiman Eropa (Menteng/Weltevreden) dengan kampung-kampung pribumi di Batavia.\n\nKutipan Kunci:\n\"Satu hal yang dapat dipastikan bahwa rasa keadilan yang dibangun dewasa ini sangatlah sulit dicari.\"\n\n[Dokumen ini dilindungi hak kurasi digital — hanya untuk pembacaan daring di portal Jejak Pahlawan Indonesia.]",
      "HALAMAN 2 — RINGKASAN ARGUMEN PERBAIKAN KAMPUNG\n\n1. Anggaran Gemeente Batavia dinilai berat sebelah dan mengabaikan kesehatan publik penduduk asli.\n2. Thamrin mendesak alokasi dana tetap untuk perbaikan drainase, penerangan jalan, dan akses air bersih di kawasan padat penduduk.\n3. Sikap konsisten inilah yang membuat rakyat Betawi dan pers pergerakan menjulukinya sebagai 'Bapak Perbaikan Kampung Indonesia'.\n\nAnotasi Sejarawan: Pidato ini memperlihatkan bahwa perjuangan nasionalisme tidak hanya bersifat retoris, melainkan menyentuh hak dasar hidup layak bagi rakyat jelata.",
      "HALAMAN 3 — REFERENSI ARSIP & DAFTAR PUSTAKA\n\n• Handelingen van den Volksraad, Zittingsjaar 1938–1939.\n• Keppres RI Nomor 175 Tahun 1960 tanggal 28 Juli 1960 tentang Penganugerahan Gelar Pahlawan Nasional.\n• Arsip Biografi Tokoh Betawi, Dinas Kebudayaan DKI Jakarta.\n\nCatatan Hak Cipta: Dilarang mengunduh, menggandakan, atau menyebarluaskan tangkapan layar tanpa izin tertulis Redaksi Jejak Pahlawan.",
    ]),
  },
  {
    slug: "catatan-strategi-gerilya-jenderal-soedirman-1948-1949",
    judul: "Dossier Eksklusif: Peta Rute & Surat Perintah Gerilya Panglima Besar Soedirman",
    deskripsi: "Analisis rute perjalanan gerilya sejauh lebih dari 1.000 km melintasi Jawa Tengah dan Jawa Timur selama Agresi Militer Belanda II.",
    kategori: "Dossier Militer",
    tahun_dokumen: "1948–1949",
    sumber: "Arsip Kurasi Sejarah TNI & Museum Sasmitaloka",
    mode: "eksklusif",
    file_url: "",
    halaman_jumlah: 3,
    cover_color: "#2E261F",
    preview_pages: JSON.stringify([
      "HALAMAN 1 — KONDISI 19 DESEMBER 1948 DI YOGYAKARTA\n\nSaat pasukan Belanda melancarkan Agresi Militer II dan menduduki ibu kota Yogyakarta, Panglima Besar Jenderal Soedirman berada dalam kondisi sakit parah dengan hanya satu paru-paru yang berfungsi.\n\nMeskipun Presiden Soekarno menyarankan agar beliau tetap di kota untuk beristirahat, Soedirman menegaskan bahwa tempat seorang panglima adalah bersama pasukannya di medan perjuangan. Dengan ditandu, beliau memimpin perang gerilya untuk membuktikan kepada dunia bahwa Republik Indonesia dan TNI masih eksis.",
      "HALAMAN 2 — KRONOLOGI RUTE GERILYA UTAMA\n\n• 19 Desember 1948: Berangkat dari Yogyakarta menuju Kretek, Bantul, dan Wonosari.\n• Januari 1949: Melintasi Pracimantoro, Ponorogo, Trenggalek, hingga Kediri.\n• Februari – Juni 1949: Menjadikan Desa Sobo, Pacitan sebagai markas komando gerilya dan menyusun koordinasi Serangan Umum 1 Maret 1949.\n• 10 Juli 1949: Kembali dengan terhormat ke Yogyakarta setelah penarikan pasukan Belanda.",
      "HALAMAN 3 — NILAI KETELADANAN & KEPPRES\n\nKeputusan Presiden Nomor 314 Tahun 1964 tanggal 10 Desember 1964 menetapkan Jenderal Soedirman sebagai Pahlawan Nasional.\n\nWarisan Strategis: Konsep pertahanan rakyat semesta yang menyatukan kekuatan militer dengan dukungan penuh masyarakat desa menjadi doktrin fundamental pertahanan Indonesia.",
    ]),
  },
  {
    slug: "korespondensi-surat-emansipasi-ra-kartini-anotasi",
    judul: "Edisi Anotasi Khusus: Telaah Surat-Surat R.A. Kartini tentang Pendidikan & Kemanusiaan",
    deskripsi: "Kajian tekstual eksklusif atas surat-surat pilihan Kartini (1899–1904) disertai konteks sosial Jawa awal abad ke-20.",
    kategori: "Kajian Naskah",
    tahun_dokumen: "1899–1904",
    sumber: "Pustaka Kurasi Jejak Pahlawan",
    mode: "eksklusif",
    file_url: "",
    halaman_jumlah: 2,
    cover_color: "#6B3A2A",
    preview_pages: JSON.stringify([
      "HALAMAN 1 — GAGASAN PENDIDIKAN INKLUSIF KARTINI\n\nDalam suratnya kepada Stella Zeehandelaar (25 Mei 1899), Kartini tidak hanya mengkritik adat pingitan, melainkan juga mengkritik ketidakadilan struktur kolonial yang membatasi akses pengetahuan bagi rakyat Bumiputera.\n\nKartini memandang pendidikan perempuan sebagai investasi peradaban: seorang ibu yang terdidik akan melahirkan generasi yang berpikiran merdeka, kritis, dan berakhlak mulia.",
      "HALAMAN 2 — PENGARUH TERHADAP PERGERAKAN NASIONAL\n\nGagasan Kartini yang terhimpun dalam 'Door Duisternis tot Licht' (Habis Gelap Terbitlah Terang) melampaui batas wilayah Rembang dan Jepara. Pemikirannya menginspirasi berdirinya Sekolah Kartini di berbagai kota serta memperkuat kesadaran nasionalisme awal abad ke-20.\n\nDasar Pengakuan: Keppres RI Nomor 108 Tahun 1964 tanggal 2 Mei 1964.",
    ]),
  },
];

const upsertArchive = db.prepare(`
  INSERT INTO archives (slug, judul, deskripsi, kategori, tahun_dokumen, sumber, mode, file_url, halaman_jumlah, preview_pages, cover_color)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(slug) DO NOTHING
`);

for (const ar of archives) {
  upsertArchive.run(
    ar.slug,
    ar.judul,
    ar.deskripsi,
    ar.kategori,
    ar.tahun_dokumen,
    ar.sumber,
    ar.mode,
    ar.file_url,
    ar.halaman_jumlah,
    ar.preview_pages,
    ar.cover_color
  );
}
console.log(`Seeded ${archives.length} hybrid digital archives.`);

// 5. Seed Commercial History Shop Products
const products = [
  {
    slug: "ebook-ensiklopedia-visual-235-pahlawan",
    nama: "E-Book Premium: Ensiklopedia Visual 235 Pahlawan Nasional Indonesia",
    kategori: "E-Book",
    harga: 79000,
    harga_coret: 129000,
    deskripsi: "Buku digital 420 halaman full-color bergaya majalah sejarah editorial. Memuat biografi ringkas, kutipan asli, peta provinsi, dan indeks SK Presiden seluruh 235 Pahlawan Nasional.",
    fitur: JSON.stringify(["Format PDF Interaktif HD + EPUB", "420 halaman layout editorial majalah", "Indeks pencarian per provinsi & era SK", "Gratis pembaruan jika ada pahlawan baru"]),
    badge: "Terlaris",
    cover_url: "/images/pahlawan/mohammad-hoesni-thamrin.jpg",
    whatsapp_number: "6281234567890",
    payment_link: "https://lynk.id/jejakpahlawan/ebook-235-pahlawan",
  },
  {
    slug: "modul-ajar-kurikulum-merdeka-sejarah-p5",
    nama: "Paket Modul Ajar & Slide Presentasi Sejarah Pahlawan (Kurikulum Merdeka)",
    kategori: "Modul Ajar",
    harga: 95000,
    harga_coret: 145000,
    deskripsi: "Dirancang khusus untuk guru SD, SMP, dan SMA. Mencakup RPP/Modul Ajar editable (Word & Canva), 12 dek presentasi visual, bank soal HOTS, dan panduan proyek P5.",
    fitur: JSON.stringify(["12 Modul Ajar siap pakai (DOCX & PDF)", "Slide presentasi estetik editable", "Bank 100 soal pilihan ganda & esai", "Lisensi penggunaan satu sekolah"]),
    badge: "Pilihan Guru",
    cover_url: "/images/pahlawan/raden-dewi-sartika.jpg",
    whatsapp_number: "6281234567890",
    payment_link: "https://lynk.id/jejakpahlawan/modul-ajar-merdeka",
  },
  {
    slug: "poster-infografis-lini-masa-pahlawan-a1",
    nama: "Set 5 Poster Infografis Sejarah & Peta 235 Pahlawan (Siap Cetak A1/A2)",
    kategori: "Poster Infografis",
    harga: 65000,
    harga_coret: 99000,
    deskripsi: "File desain vektor & resolusi cetak 300 DPI bertema Lini Masa Kemerdekaan, Peta Sebaran Pahlawan Nusantara, dan Galeri Kutipan Pendiri Bangsa. Cocok untuk ruang kelas & perpustakaan.",
    fitur: JSON.stringify(["5 desain poster ukuran A1 & A2 (300 DPI)", "Format PDF Print-Ready + PNG", "Tipografi editorial bernuansa arsip museum", "Bebas cetak ulang untuk lingkungan sekolah"]),
    badge: "Desain Museum",
    cover_url: "/images/pahlawan/jenderal-soedirman.jpg",
    whatsapp_number: "6281234567890",
    payment_link: "https://lynk.id/jejakpahlawan/poster-infografis",
  },
  {
    slug: "kartu-kuis-edukasi-tebak-pahlawan-printable",
    nama: "Flashcard Edukatif 'Tebak Pahlawan Nusantara' (100 Kartu Cetak)",
    kategori: "Modul Ajar",
    harga: 49000,
    harga_coret: 75000,
    deskripsi: "Media belajar interaktif berbasis permainan untuk kelas sejarah, ekstrakurikuler, maupun belajar di rumah bersama keluarga.",
    fitur: JSON.stringify(["100 kartu dua sisi (Potret + Petunjuk)", "Panduan 4 mode permainan kelas", "File siap potong ukuran A4", "Cocok untuk usia 10 tahun ke atas"]),
    badge: "Seru untuk Kelas",
    cover_url: "/images/pahlawan/ismail-marzuki.jpg",
    whatsapp_number: "6281234567890",
    payment_link: "https://lynk.id/jejakpahlawan/flashcard-pahlawan",
  },
  {
    slug: "bundel-perpustakaan-sekolah-lengkap",
    nama: "Bundel Lengkap Perpustakaan & Sekolah (Semua E-Book + Modul + Poster)",
    kategori: "Bundel Sekolah",
    harga: 199000,
    harga_coret: 350000,
    deskripsi: "Solusi hemat bagi sekolah, perpustakaan daerah, dan komunitas literasi sejarah untuk memiliki seluruh koleksi produk digital Jejak Pahlawan dalam satu paket.",
    fitur: JSON.stringify(["Semua E-Book, Modul Ajar, Poster & Flashcard", "Sertifikat lisensi institusi resmi", "Kwitansi resmi untuk administrasi BOS/sekolah", "Akses prioritas pembaruan konten 1 tahun"]),
    badge: "Hemat 43%",
    cover_url: "/images/pahlawan/ir-h-djuanda-kartawijaya.jpg",
    whatsapp_number: "6281234567890",
    payment_link: "https://lynk.id/jejakpahlawan/bundel-sekolah",
  },
];

const upsertProduct = db.prepare(`
  INSERT INTO products (slug, nama, kategori, harga, harga_coret, deskripsi, fitur, badge, cover_url, whatsapp_number, payment_link)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(slug) DO NOTHING
`);

for (const p of products) {
  upsertProduct.run(
    p.slug,
    p.nama,
    p.kategori,
    p.harga,
    p.harga_coret,
    p.deskripsi,
    p.fitur,
    p.badge,
    p.cover_url,
    p.whatsapp_number,
    p.payment_link
  );
}
console.log(`Seeded ${products.length} history shop products.`);
console.log("Database ready at:", DB_PATH);
