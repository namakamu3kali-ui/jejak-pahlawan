import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getAdminHeroes, getDashboardStats, getDb } from "@/lib/db";
import { slugify } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const heroes = getAdminHeroes(q);
  const stats = getDashboardStats();
  return NextResponse.json({ heroes, stats });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const b = await request.json();
    const nama = String(b.nama || "").trim();
    if (!nama) return NextResponse.json({ error: "Nama pahlawan wajib diisi." }, { status: 400 });

    const db = getDb();
    const maxRow = db.prepare("SELECT MAX(no) as m FROM heroes").get() as Record<string, unknown>;
    const nextNo = Number(b.no) || Number(maxRow?.m || 235) + 1;
    const baseSlug = slugify(nama) || `pahlawan-${nextNo}`;
    const existing = db.prepare("SELECT id FROM heroes WHERE slug = ?").get(baseSlug);
    const slug = existing ? `${baseSlug}-${nextNo}` : baseSlug;
    const fotoUrl = String(b.fotoUrl || "/images/pahlawan/default-placeholder.svg").trim();
    const hasPhoto = fotoUrl && !fotoUrl.includes("default-placeholder") ? 1 : 0;

    const info = db
      .prepare(`
        INSERT INTO heroes (
          no, slug, nama, julukan, provinsi, no_sk, tanggal_sk, tahun_sk,
          tempat_lahir, tanggal_lahir, tempat_wafat, tanggal_wafat,
          nama_makam, alamat_makam, tautan_maps, foto_url, has_photo,
          quote, biografi, petugas_makam, kontak_petugas, sumber_petugas, catatan_internal
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        nextNo,
        slug,
        nama,
        String(b.julukan || ""),
        String(b.provinsi || "").toUpperCase(),
        String(b.noSk || ""),
        String(b.tanggalSk || ""),
        b.tahunSk ? Number(b.tahunSk) : null,
        String(b.tempatLahir || ""),
        String(b.tanggalLahir || ""),
        String(b.tempatWafat || ""),
        String(b.tanggalWafat || ""),
        String(b.namaMakam || ""),
        String(b.alamatMakam || ""),
        String(b.tautanMaps || ""),
        fotoUrl,
        hasPhoto,
        String(b.quote || ""),
        String(b.biografi || ""),
        String(b.petugasMakam || ""),
        String(b.kontakPetugas || ""),
        String(b.sumberPetugas || ""),
        String(b.catatanInternal || "")
      );

    return NextResponse.json({ success: true, id: Number(info.lastInsertRowid), slug });
  } catch (e) {
    return NextResponse.json({ error: `Gagal menambah pahlawan: ${String(e)}` }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const b = await request.json();
    const id = Number(b.id);
    if (!id) return NextResponse.json({ error: "ID pahlawan tidak valid." }, { status: 400 });

    const fotoUrl = String(b.fotoUrl || "/images/pahlawan/default-placeholder.svg").trim();
    const hasPhoto = fotoUrl && !fotoUrl.includes("default-placeholder") ? 1 : 0;

    const db = getDb();
    db.prepare(`
      UPDATE heroes SET
        nama = ?, julukan = ?, provinsi = ?, no_sk = ?, tanggal_sk = ?, tahun_sk = ?,
        tempat_lahir = ?, tanggal_lahir = ?, tempat_wafat = ?, tanggal_wafat = ?,
        nama_makam = ?, alamat_makam = ?, tautan_maps = ?, foto_url = ?, has_photo = ?,
        quote = ?, biografi = ?, petugas_makam = ?, kontak_petugas = ?, sumber_petugas = ?,
        catatan_internal = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      String(b.nama || ""),
      String(b.julukan || ""),
      String(b.provinsi || "").toUpperCase(),
      String(b.noSk || ""),
      String(b.tanggalSk || ""),
      b.tahunSk ? Number(b.tahunSk) : null,
      String(b.tempatLahir || ""),
      String(b.tanggalLahir || ""),
      String(b.tempatWafat || ""),
      String(b.tanggalWafat || ""),
      String(b.namaMakam || ""),
      String(b.alamatMakam || ""),
      String(b.tautanMaps || ""),
      fotoUrl,
      hasPhoto,
      String(b.quote || ""),
      String(b.biografi || ""),
      String(b.petugasMakam || ""),
      String(b.kontakPetugas || ""),
      String(b.sumberPetugas || ""),
      String(b.catatanInternal || ""),
      id
    );

    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: `Gagal memperbarui pahlawan: ${String(e)}` }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "ID diperlukan" }, { status: 400 });

  const db = getDb();
  db.prepare("DELETE FROM heroes WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
