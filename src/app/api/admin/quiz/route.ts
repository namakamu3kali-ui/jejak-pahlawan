import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getCustomQuizQuestions, getDb } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ questions: getCustomQuizQuestions(false) });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const b = await request.json();
    const prompt = String(b.prompt || "").trim();
    const optionA = String(b.optionA || "").trim();
    const optionB = String(b.optionB || "").trim();
    const optionC = String(b.optionC || "").trim();
    const optionD = String(b.optionD || "").trim();
    const correctOption = ["A", "B", "C", "D"].includes(String(b.correctOption))
      ? String(b.correctOption)
      : "A";

    if (!prompt || !optionA || !optionB || !optionC || !optionD) {
      return NextResponse.json(
        { error: "Pertanyaan dan keempat pilihan jawaban (A–D) wajib diisi." },
        { status: 400 }
      );
    }

    getDb()
      .prepare(`
        INSERT INTO quiz_questions (
          prompt, image_url, quote_text, option_a, option_b, option_c, option_d,
          correct_option, explanation, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        prompt,
        String(b.imageUrl || "").trim(),
        String(b.quoteText || "").trim(),
        optionA,
        optionB,
        optionC,
        optionD,
        correctOption,
        String(b.explanation || "").trim(),
        b.isActive === false ? 0 : 1
      );

    return NextResponse.json({ success: true });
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
    const prompt = String(b.prompt || "").trim();
    const optionA = String(b.optionA || "").trim();
    const optionB = String(b.optionB || "").trim();
    const optionC = String(b.optionC || "").trim();
    const optionD = String(b.optionD || "").trim();
    const correctOption = ["A", "B", "C", "D"].includes(String(b.correctOption))
      ? String(b.correctOption)
      : "A";

    if (!id || !prompt || !optionA || !optionB || !optionC || !optionD) {
      return NextResponse.json(
        { error: "ID, pertanyaan, dan pilihan A–D wajib diisi." },
        { status: 400 }
      );
    }

    getDb()
      .prepare(`
        UPDATE quiz_questions SET
          prompt = ?, image_url = ?, quote_text = ?,
          option_a = ?, option_b = ?, option_c = ?, option_d = ?,
          correct_option = ?, explanation = ?, is_active = ?
        WHERE id = ?
      `)
      .run(
        prompt,
        String(b.imageUrl || "").trim(),
        String(b.quoteText || "").trim(),
        optionA,
        optionB,
        optionC,
        optionD,
        correctOption,
        String(b.explanation || "").trim(),
        b.isActive === false ? 0 : 1,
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
  getDb().prepare("DELETE FROM quiz_questions WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
