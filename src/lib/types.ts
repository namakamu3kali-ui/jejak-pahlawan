export interface HeroPublic {
  id: number;
  no: number;
  slug: string;
  nama: string;
  julukan: string;
  provinsi: string;
  noSk: string;
  tanggalSk: string;
  tahunSk: number | null;
  tempatLahir: string;
  tanggalLahir: string;
  tempatWafat: string;
  tanggalWafat: string;
  namaMakam: string;
  alamatMakam: string;
  tautanMaps: string;
  fotoUrl: string;
  hasPhoto: boolean;
  quote: string;
  biografi: string;
  updatedAt: string;
}

export interface HeroAdmin extends HeroPublic {
  petugasMakam: string;
  kontakPetugas: string;
  sumberPetugas: string;
  catatanInternal: string;
}

export interface Article {
  id: number;
  slug: string;
  judul: string;
  ringkasan: string;
  konten: string;
  kategori: "Berita" | "Cerita Sejarah" | "Opini" | "Liputan Khusus";
  penulis: string;
  coverUrl: string;
  waktuBacaMenit: number;
  publishedAt: string;
  featured: boolean;
}

export interface ArchiveItem {
  id: number;
  slug: string;
  judul: string;
  deskripsi: string;
  kategori: string;
  tahunDokumen: string;
  sumber: string;
  mode: "terbuka" | "eksklusif";
  fileUrl: string; // Only populated for terbuka or admin
  halamanJumlah: number;
  previewPages: string[]; // For eksklusif view-only reader
  coverColor: string;
  downloadsCount: number;
  createdAt: string;
}

export interface ShopProduct {
  id: number;
  slug: string;
  nama: string;
  kategori: "E-Book" | "Modul Ajar" | "Poster Infografis" | "Bundel Sekolah";
  harga: number;
  hargaCoret: number | null;
  deskripsi: string;
  fitur: string[];
  badge: string;
  coverUrl: string;
  whatsappNumber: string;
  paymentLink: string;
  stokTersedia: boolean;
}

export interface ArchiveDownloadLog {
  id: number;
  archiveId: number;
  archiveTitle: string;
  email: string;
  nama: string;
  instansi: string;
  createdAt: string;
}

export interface SiteSettings {
  siteName: string;
  siteAccent: string;
  siteTagline: string;
  logoUrl: string;
  heroBgImageUrl: string;
  heroBadge: string;
  heroTitlePrefix: string;
  heroTitleAccent: string;
  heroTitleSuffix: string;
  heroDescription: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  aboutLabel: string;
  aboutTitle: string;
  bentoInfoTitle: string;
  bentoInfoDesc: string;
  pillarsTitle: string;
  pillarsSubtitle: string;
  commitmentTitle: string;
  commitmentDesc: string;
  visionTitle: string;
  ctaTitle: string;
  ctaDesc: string;
  footerDescription: string;
  contactEmail: string;
  contactLocation: string;
}

export interface CustomQuizQuestion {
  id: number;
  prompt: string;
  imageUrl: string;
  quoteText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: "A" | "B" | "C" | "D";
  explanation: string;
  isActive: boolean;
  createdAt: string;
}


