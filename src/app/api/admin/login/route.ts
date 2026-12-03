import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { createSessionToken, getAdminSession, SESSION_COOKIE, verifyPassword } from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, admin: session });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    const db = getDb();
    const admin = db
      .prepare("SELECT email, name, password_hash FROM admins WHERE email = ?")
      .get(email) as Record<string, unknown> | undefined;

    if (!admin || !verifyPassword(password, String(admin.password_hash))) {
      return NextResponse.json({ error: "Email atau kata sandi salah." }, { status: 401 });
    }

    const token = createSessionToken(String(admin.email), String(admin.name));
    const res = NextResponse.json({
      success: true,
      admin: { email: String(admin.email), name: String(admin.name) },
    });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Gagal memproses login." }, { status: 500 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
