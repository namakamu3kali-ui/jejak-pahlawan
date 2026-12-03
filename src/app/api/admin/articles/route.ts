import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getArticles, getDb } from "@/lib/db";
import { slugify } from "@/lib/utils";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ articles: getArticles() });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const b = await request.json();
    const judul = String(b.judul || "").trim();
    const konten = String(b.konten || "").trim();
    if (!judul || !konten) {
      return NextResponse.json({ error: "Judul dan konten wajib diisi." }, { status: 400 });
    }
    const db = getDb();
    const baseSlug = slugify(judul) || `artikel-${Date.now()}`;
    const existing = db.prepare("SELECT id FROM articles WHERE slug = ?").get(baseSlug);
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;
    const words = konten.split(/\s+/).length;
    const waktuBaca = Number(b.waktuBacaMenit) || Math.max(2, Math.ceil(words / 200));

    db.prepare(`
      INSERT INTO articles (slug, judul, ringkasan, konten, kategori, penulis, cover_url, waktu_baca_menit, published_at, featured)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      slug,
      judul,
      String(b.ringkasan || konten.slice(0, 180)),
      konten,
      String(b.kategori || "Berita"),
      String(b.penulis || session.name),
      String(b.coverUrl || "/images/pahlawan/mohammad-hoesni-thamrin.jpg"),
      waktuBaca,
      String(b.publishedAt || new Date().toISOString().slice(0, 10)),
      b.featured ? 1 : 0
    );

    return NextResponse.json({ success: true, slug });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const b = await request.json();
    const id = Number(b.id);
    const judul = String(b.judul || "").trim();
    const konten = String(b.konten || "").trim();
    if (!id || !judul || !konten) {
      return NextResponse.json({ error: "ID, judul, dan konten wajib diisi." }, { status: 400 });
    }
    const words = konten.split(/\s+/).length;
    const waktuBaca = Number(b.waktuBacaMenit) || Math.max(2, Math.ceil(words / 200));

    getDb()
      .prepare(`
        UPDATE articles SET
          judul = ?, ringkasan = ?, konten = ?, kategori = ?, penulis = ?,
          cover_url = ?, waktu_baca_menit = ?, featured = ?
        WHERE id = ?
      `)
      .run(
        judul,
        String(b.ringkasan || konten.slice(0, 180)),
        konten,
        String(b.kategori || "Berita"),
        String(b.penulis || session.name),
        String(b.coverUrl || "/images/pahlawan/mohammad-hoesni-thamrin.jpg"),
        waktuBaca,
        b.featured ? 1 : 0,
        id
      );

    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "ID diperlukan" }, { status: 400 });
  getDb().prepare("DELETE FROM articles WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
