export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatIndonesianDate(isoOrText: string): string {
  if (!isoOrText) return "-";
  const d = new Date(isoOrText);
  if (Number.isNaN(d.getTime())) return isoOrText;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function buildHeroBiographyFallback(hero: {
  nama: string;
  julukan: string;
  provinsi: string;
  noSk: string;
  tanggalSk: string;
  tahunSk: number | null;
  tanggalLahir: string;
  tanggalWafat: string;
  namaMakam: string;
}): string {
  const parts: string[] = [];
  parts.push(
    `${hero.nama}${hero.julukan ? `, yang dikenal luas sebagai "${hero.julukan}",` : ""} merupakan salah satu Pahlawan Nasional Republik Indonesia yang berasal dari ${hero.provinsi || "Nusantara"}.`
  );
  if (hero.tanggalLahir || hero.tanggalWafat) {
    parts.push(
      `Dalam lintasan sejarah bangsa${hero.tanggalLahir ? ` sejak kelahirannya pada ${hero.tanggalLahir}` : ""}${hero.tanggalWafat ? ` hingga wafat pada ${hero.tanggalWafat}` : ""}, kiprah dan keteladanannya menjadi fondasi penting bagi perjuangan kemerdekaan serta pembangunan karakter bangsa Indonesia.`
    );
  }
  if (hero.noSk || hero.tahunSk) {
    parts.push(
      `Atas jasa-jasa luar biasa kepada negara dan bangsa, Pemerintah Republik Indonesia secara resmi menganugerahkan gelar Pahlawan Nasional melalui Keputusan Presiden Nomor ${hero.noSk || "-"}${hero.tanggalSk ? ` tertanggal ${hero.tanggalSk}` : hero.tahunSk ? ` pada tahun ${hero.tahunSk}` : ""}.`
    );
  }
  if (hero.namaMakam && hero.namaMakam.toLowerCase() !== "tidak diketahui") {
    parts.push(
      `Saat ini, pusara beliau bersemayam di ${hero.namaMakam} dan menjadi situs ziarah serta wisata edukasi sejarah bagi generasi penerus.`
    );
  }
  return parts.join("\n\n");
}

export function isRichHtml(text: string): boolean {
  return /<(p|div|br|b|strong|i|em|u|ul|ol|li|span|font|h[1-6]|blockquote)\b/i.test(text || "");
}

export function sanitizeRichHtml(html: string): string {
  return (html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .replace(/javascript:/gi, "");
}

