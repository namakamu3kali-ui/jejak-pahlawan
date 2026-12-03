import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";
import { getArticleBySlug, getArticles } from "@/lib/db";
import { formatIndonesianDate, isRichHtml, sanitizeRichHtml } from "@/lib/utils";
import AdSlot from "@/components/AdSlot";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return { title: "Artikel Tidak Ditemukan" };
  return {
    title: article.judul,
    description: article.ringkasan,
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const related = getArticles()
    .filter((a) => a.id !== article.id)
    .slice(0, 3);

  return (
    <div className="bg-cream-50">
      <div className="bg-gradient-to-r from-[#D7EEF8] via-[#EEF8FC] to-joy-orangeLight border-b-2 border-slate-200/80 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Link
            href="/berita"
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border-2 border-slate-200 text-xs font-extrabold text-navy-900 hover:border-joy-orange hover:text-joy-orangeDark transition-colors shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Cerita &amp; Berita Sejarah
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <article className="lg:col-span-8 space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="px-3 py-1 bg-crimson-800 text-white font-bold uppercase tracking-wider rounded-full">
                  {article.kategori}
                </span>
                <span className="inline-flex items-center gap-1 text-neutral-500">
                  <Clock className="w-3.5 h-3.5" /> Estimasi {article.waktuBacaMenit} menit baca
                </span>
                <span className="inline-flex items-center gap-1 text-neutral-500">
                  <Calendar className="w-3.5 h-3.5" /> {formatIndonesianDate(article.publishedAt)}
                </span>
              </div>

              <h1 className="font-sans text-3xl sm:text-4xl lg:text-5xl font-bold text-[#141715] tracking-tight leading-[1.15]">
                {article.judul}
              </h1>

              <p className="text-lg text-neutral-600 leading-relaxed">
                {article.ringkasan}
              </p>

              <div className="flex items-center gap-2 text-xs text-neutral-600 pt-3 border-t border-neutral-200">
                <User className="w-4 h-4 text-crimson-800" />
                <span>
                  Ditulis oleh <strong className="text-[#141715]">{article.penulis}</strong>
                </span>
              </div>
            </div>

            {article.coverUrl && (
              <div className="aspect-[16/9] overflow-hidden rounded-2xl bg-neutral-100 border border-neutral-200">
                <img
                  src={article.coverUrl}
                  alt={article.judul}
                  className="w-full h-full object-cover object-center"
                />
              </div>
            )}

            <div className="bg-[#F6F7F5] border border-neutral-200/80 p-6 sm:p-10 rounded-2xl font-editorial text-lg text-[#141715] leading-[1.9]">
              {isRichHtml(article.konten) ? (
                <div
                  className="prose-rich"
                  dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(article.konten) }}
                />
              ) : (
                <div className="space-y-6">
                  {article.konten.split(/\n\n+/).map((para, idx) => (
                    <p
                      key={idx}
                      className={
                        idx === 0
                          ? "first-letter:float-left first-letter:font-serif first-letter:text-5xl first-letter:font-bold first-letter:text-crimson-800 first-letter:mr-3 first-letter:leading-none"
                          : ""
                      }
                    >
                      {para}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </article>

          <aside className="lg:col-span-4 space-y-6">
            <AdSlot variant="sidebar" slotId="ARTICLE-DETAIL-SIDEBAR" />
            <div className="bg-[#F6F7F5] border border-neutral-200/80 p-6 rounded-2xl space-y-4">
              <h3 className="font-bold text-base text-[#141715]">Bacaan Sejarah Lainnya</h3>
              <div className="space-y-4">
                {related.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/berita/${rel.slug}`}
                    className="group block pb-3 border-b border-neutral-200/70 last:border-b-0 last:pb-0"
                  >
                    <div className="text-[10px] font-bold uppercase tracking-wider text-crimson-800">
                      {rel.kategori} &bull; {rel.waktuBacaMenit} mnt
                    </div>
                    <div className="font-bold text-sm text-[#141715] group-hover:text-crimson-800 mt-1">
                      {rel.judul}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
