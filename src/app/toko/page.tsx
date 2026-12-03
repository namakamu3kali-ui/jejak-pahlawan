import type { Metadata } from "next";
import Link from "next/link";
import { Check, ExternalLink, MessageCircle, ShoppingBag, Sparkles } from "lucide-react";
import { getProducts } from "@/lib/db";
import { formatRupiah } from "@/lib/utils";
import AdSlot from "@/components/AdSlot";
import ArchiveBookshelf3D from "@/components/threeui/ArchiveBookshelf3D";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Toko Sejarah — E-Book, Modul Ajar & Poster Infografis",
  description:
    "Dapatkan E-Book Ensiklopedia Pahlawan Nasional, Modul Ajar Kurikulum Merdeka, dan Poster Infografis Sejarah siap cetak untuk sekolah dan perpustakaan.",
};

const CATEGORIES = ["ALL", "E-Book", "Modul Ajar", "Poster Infografis", "Bundel Sekolah"];

export default async function TokoSejarahPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string }>;
}) {
  const sp = await searchParams;
  const activeCat = sp.kategori || "ALL";
  const products = getProducts(activeCat);

  return (
    <div className="bg-cream-50">
      <section className="bg-gradient-to-b from-[#D7EEF8] via-[#EEF8FC] to-cream-50 border-b-2 border-slate-200/80 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-3.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-joy-yellowLight border-2 border-joy-yellow text-navy-900 text-xs font-extrabold shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-joy-orange" /> Koleksi Buku, Modul &amp; Poster
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-navy-900">
            Toko Sejarah <span className="text-joy-blueDark">Indonesia</span>
          </h1>
          <p className="text-sm sm:text-base text-navy-700 font-semibold max-w-2xl leading-relaxed">
            Lengkapi ruang belajar di rumah dan sekolah dengan E-Book visual, perangkat ajar
            Kurikulum Merdeka, dan poster pahlawan penuh warna!
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat}
                href={cat === "ALL" ? "/toko" : `/toko?kategori=${encodeURIComponent(cat)}`}
                className={`px-4 py-1.5 text-xs font-extrabold rounded-2xl border-2 border-b-[3px] transition-all ${
                  activeCat === cat
                    ? "bg-joy-yellow text-navy-900 border-joy-yellowDark"
                    : "bg-white text-navy-700 border-slate-200 hover:border-joy-yellowDark"
                }`}
              >
                {cat === "ALL" ? "Semua Produk" : cat}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        <ArchiveBookshelf3D
          heading="Etalase 3D Koleksi Pustaka & Modul Ajar"
          volumes={products.map((prod, idx) => {
            const palette = ["#7A1C28", "#2C4A3E", "#8C6520", "#4A1525", "#2B3A4A"];
            const waText = `Halo Admin Jejak Pahlawan, saya tertarik memesan produk "${prod.nama}" (${formatRupiah(
              prod.harga
            )}).`;
            return {
              id: prod.id,
              title: prod.nama,
              subtitle: `${prod.kategori} • ${formatRupiah(prod.harga)}`,
              badge: prod.badge || prod.kategori,
              color: palette[idx % palette.length],
              description: prod.deskripsi,
              actionLabel: "Pesan via WhatsApp",
              href: `https://wa.me/${prod.whatsappNumber}?text=${encodeURIComponent(waText)}`,
            };
          })}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {products.map((prod) => {
            const waText = `Halo Admin Jejak Pahlawan, saya tertarik memesan produk "${prod.nama}" (${formatRupiah(
              prod.harga
            )}). Mohon informasi cara pembayarannya.`;
            const waLink = `https://wa.me/${prod.whatsappNumber}?text=${encodeURIComponent(waText)}`;

            return (
              <div
                key={prod.id}
                className="bg-white border border-neutral-200/80 rounded-2xl overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-lg transition-shadow"
              >
                <div>
                  <div className="aspect-[16/10] bg-neutral-100 relative overflow-hidden">
                    <img
                      src={prod.coverUrl || "/images/pahlawan/default-placeholder.svg"}
                      alt={prod.nama}
                      className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="px-3 py-1 bg-[#141715]/85 text-white text-[10px] font-bold uppercase tracking-wider rounded-full">
                        {prod.kategori}
                      </span>
                      {prod.badge && (
                        <span className="px-3 py-1 bg-[#E6C36A] text-[#141715] text-[10px] font-bold uppercase tracking-wider rounded-full">
                          {prod.badge}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-6 space-y-3">
                    <h2 className="font-sans font-bold text-lg text-[#141715] leading-snug">
                      {prod.nama}
                    </h2>

                    <div className="flex items-baseline gap-2.5">
                      <span className="font-sans text-2xl font-bold text-crimson-800">
                        {formatRupiah(prod.harga)}
                      </span>
                      {prod.hargaCoret && (
                        <span className="text-sm text-neutral-400 line-through">
                          {formatRupiah(prod.hargaCoret)}
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-neutral-600 leading-relaxed">
                      {prod.deskripsi}
                    </p>

                    {prod.fitur.length > 0 && (
                      <ul className="space-y-1.5 pt-3 border-t border-neutral-100">
                        {prod.fitur.map((f, i) => (
                          <li key={i} className="text-xs text-neutral-700 flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="p-6 pt-0 space-y-2">
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-full inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" /> Checkout via WhatsApp
                  </a>
                  {prod.paymentLink && (
                    <a
                      href={prod.paymentLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-4 bg-[#141715] hover:bg-crimson-800 text-white text-xs font-bold rounded-full inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <ShoppingBag className="w-4 h-4" /> Bayar Instan (Payment Link)
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <AdSlot variant="banner" slotId="SHOP-BOTTOM-BANNER" />
      </div>
    </div>
  );
}
