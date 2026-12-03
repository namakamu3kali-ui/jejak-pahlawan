import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getArchiveDownloads, getArchives, getDb } from "@/lib/db";
import { slugify } from "@/lib/utils";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({
    archives: getArchives(undefined, true),
    downloads: getArchiveDownloads(),
  });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const b = await request.json();
    const judul = String(b.judul || "").trim();
    const mode = b.mode === "eksklusif" ? "eksklusif" : "terbuka";
    if (!judul) return NextResponse.json({ error: "Judul arsip wajib diisi." }, { status: 400 });

    const db = getDb();
    const baseSlug = slugify(judul) || `arsip-${Date.now()}`;
    const existing = db.prepare("SELECT id FROM archives WHERE slug = ?").get(baseSlug);
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const previewPages =
      mode === "eksklusif"
        ? String(b.previewText || "")
            .split(/\n---\n/)
            .map((p) => p.trim())
            .filter(Boolean)
        : [];

    db.prepare(`
      INSERT INTO archives (slug, judul, deskripsi, kategori, tahun_dokumen, sumber, mode, file_url, halaman_jumlah, preview_pages, cover_color)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      slug,
      judul,
      String(b.deskripsi || ""),
      String(b.kategori || "Dokumen Sejarah"),
      String(b.tahunDokumen || "2026"),
      String(b.sumber || "Redaksi Jejak Pahlawan"),
      mode,
      mode === "terbuka" ? String(b.fileUrl || "/archives/modul-kronologi-235-pahlawan.txt") : "",
      Number(b.halamanJumlah) || Math.max(1, previewPages.length),
      JSON.stringify(previewPages),
      String(b.coverColor || (mode === "eksklusif" ? "#4A1525" : "#2C4A3E"))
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
    const mode = b.mode === "eksklusif" ? "eksklusif" : "terbuka";
    if (!id || !judul) {
      return NextResponse.json({ error: "ID dan judul arsip wajib diisi." }, { status: 400 });
    }

    const previewPages =
      mode === "eksklusif"
        ? String(b.previewText || "")
            .split(/\n---\n/)
            .map((p) => p.trim())
            .filter(Boolean)
        : [];

    getDb()
      .prepare(`
        UPDATE archives SET
          judul = ?, deskripsi = ?, kategori = ?, tahun_dokumen = ?, sumber = ?,
          mode = ?, file_url = ?, halaman_jumlah = ?, preview_pages = ?, cover_color = ?
        WHERE id = ?
      `)
      .run(
        judul,
        String(b.deskripsi || ""),
        String(b.kategori || "Dokumen Sejarah"),
        String(b.tahunDokumen || "2026"),
        String(b.sumber || "Redaksi Jejak Pahlawan"),
        mode,
        mode === "terbuka" ? String(b.fileUrl || "/archives/modul-kronologi-235-pahlawan.txt") : "",
        Number(b.halamanJumlah) || Math.max(1, previewPages.length),
        JSON.stringify(previewPages),
        String(b.coverColor || (mode === "eksklusif" ? "#4A1525" : "#2C4A3E")),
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
  getDb().prepare("DELETE FROM archives WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
