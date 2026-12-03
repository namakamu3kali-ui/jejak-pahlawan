import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const archiveId = Number(body.archiveId);
    const email = String(body.email || "").trim().toLowerCase();
    const nama = String(body.nama || "").trim();
    const instansi = String(body.instansi || "").trim();

    if (!archiveId || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Mohon masukkan alamat email yang valid untuk mengunduh arsip." },
        { status: 400 }
      );
    }

    const db = getDb();
    const archive = db
      .prepare("SELECT id, mode, file_url, judul FROM archives WHERE id = ?")
      .get(archiveId) as Record<string, unknown> | undefined;

    if (!archive) {
      return NextResponse.json({ error: "Arsip tidak ditemukan." }, { status: 404 });
    }
    if (String(archive.mode) !== "terbuka") {
      return NextResponse.json(
        { error: "Arsip ini bersifat Eksklusif (view-only) dan tidak dapat diunduh." },
        { status: 403 }
      );
    }

    db.prepare(
      "INSERT INTO archive_downloads (archive_id, email, nama, instansi) VALUES (?, ?, ?, ?)"
    ).run(archiveId, email, nama, instansi);

    db.prepare("UPDATE archives SET downloads_count = downloads_count + 1 WHERE id = ?").run(archiveId);

    return NextResponse.json({
      success: true,
      fileUrl: String(archive.file_url),
      judul: String(archive.judul),
    });
  } catch {
    return NextResponse.json({ error: "Terjadi kesalahan saat memproses unduhan." }, { status: 500 });
  }
}
