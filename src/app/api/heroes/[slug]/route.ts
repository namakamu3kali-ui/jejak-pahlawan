import { NextRequest, NextResponse } from "next/server";
import { getPublicHeroBySlug } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const hero = getPublicHeroBySlug(slug);
  if (!hero) {
    return NextResponse.json({ error: "Pahlawan tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json({ hero });
}
