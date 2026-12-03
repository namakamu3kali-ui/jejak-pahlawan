import { NextRequest, NextResponse } from "next/server";
import { getPublicHeroes, getPublicProvinces, getRandomPublicHero } from "@/lib/db";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  if (searchParams.get("random") === "1") {
    const hero = getRandomPublicHero();
    return NextResponse.json({ hero });
  }

  const q = searchParams.get("q") || "";
  const provinsi = searchParams.get("provinsi") || "ALL";
  const era = searchParams.get("era") || "ALL";
  const limit = searchParams.get("limit") ? Number(searchParams.get("limit")) : undefined;
  const offset = searchParams.get("offset") ? Number(searchParams.get("offset")) : 0;

  const { items, total } = getPublicHeroes({ q, provinsi, era, limit, offset });
  const provinces = searchParams.get("includeProvinces") === "1" ? getPublicProvinces() : undefined;

  return NextResponse.json({ items, total, provinces });
}
