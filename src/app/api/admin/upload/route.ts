import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { getAdminSession } from "@/lib/auth";
import { slugify } from "@/lib/utils";

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const target = String(formData.get("target") || "pahlawan");

    if (!file) {
      return NextResponse.json({ error: "File tidak ditemukan." }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const ext = path.extname(file.name).toLowerCase() || ".jpg";
    const baseName = slugify(path.basename(file.name, ext)) || `upload-${Date.now()}`;
    const fileName = `${baseName}-${Date.now().toString().slice(-5)}${ext}`;

    const subDir =
      target === "archives"
        ? "archives"
        : target === "branding"
        ? path.join("images", "branding")
        : target === "media"
        ? path.join("images", "uploads")
        : path.join("images", "pahlawan");
    const outDir = path.join(process.cwd(), "public", subDir);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, fileName), buffer);

    const publicUrl =
      target === "archives"
        ? `/archives/${fileName}`
        : target === "branding"
        ? `/images/branding/${fileName}`
        : target === "media"
        ? `/images/uploads/${fileName}`
        : `/images/pahlawan/${fileName}`;
    return NextResponse.json({ success: true, url: publicUrl });
  } catch (e) {
    return NextResponse.json({ error: `Gagal mengunggah file: ${String(e)}` }, { status: 500 });
  }
}
