import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getDb, getProducts } from "@/lib/db";
import { slugify } from "@/lib/utils";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ products: getProducts() });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const b = await request.json();
    const nama = String(b.nama || "").trim();
    const harga = Number(b.harga);
    if (!nama || !harga) {
      return NextResponse.json({ error: "Nama produk dan harga wajib diisi." }, { status: 400 });
    }

    const db = getDb();
    const baseSlug = slugify(nama) || `produk-${Date.now()}`;
    const existing = db.prepare("SELECT id FROM products WHERE slug = ?").get(baseSlug);
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const fiturList = Array.isArray(b.fitur)
      ? b.fitur
      : String(b.fitur || "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);

    db.prepare(`
      INSERT INTO products (slug, nama, kategori, harga, harga_coret, deskripsi, fitur, badge, cover_url, whatsapp_number, payment_link, stok_tersedia)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `).run(
      slug,
      nama,
      String(b.kategori || "E-Book"),
      harga,
      b.hargaCoret ? Number(b.hargaCoret) : null,
      String(b.deskripsi || ""),
      JSON.stringify(fiturList),
      String(b.badge || "Baru"),
      String(b.coverUrl || "/images/pahlawan/mohammad-hoesni-thamrin.jpg"),
      String(b.whatsappNumber || "6281234567890"),
      String(b.paymentLink || "")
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
    const nama = String(b.nama || "").trim();
    const harga = Number(b.harga);
    if (!id || !nama || !harga) {
      return NextResponse.json({ error: "ID, nama produk, dan harga wajib diisi." }, { status: 400 });
    }

    const fiturList = Array.isArray(b.fitur)
      ? b.fitur
      : String(b.fitur || "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);

    getDb()
      .prepare(`
        UPDATE products SET
          nama = ?, kategori = ?, harga = ?, harga_coret = ?, deskripsi = ?,
          fitur = ?, badge = ?, cover_url = ?, whatsapp_number = ?, payment_link = ?
        WHERE id = ?
      `)
      .run(
        nama,
        String(b.kategori || "E-Book"),
        harga,
        b.hargaCoret ? Number(b.hargaCoret) : null,
        String(b.deskripsi || ""),
        JSON.stringify(fiturList),
        String(b.badge || "Baru"),
        String(b.coverUrl || "/images/pahlawan/mohammad-hoesni-thamrin.jpg"),
        String(b.whatsappNumber || "6281234567890"),
        String(b.paymentLink || ""),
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
  getDb().prepare("DELETE FROM products WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
