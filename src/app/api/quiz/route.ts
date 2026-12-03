import { NextResponse } from "next/server";
import { getCustomQuizQuestions, getPublicHeroes } from "@/lib/db";

interface QuizQuestion {
  id: string;
  type: "quote" | "photo" | "province" | "sk" | "custom";
  prompt: string;
  imageUrl?: string;
  quoteText?: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export async function GET() {
  const questions: QuizQuestion[] = [];

  // 1. Load active custom questions from Admin CMS first
  const customRows = shuffle(getCustomQuizQuestions(true));
  for (const row of customRows.slice(0, 10)) {
    const optionMap: Record<string, string> = {
      A: row.optionA,
      B: row.optionB,
      C: row.optionC,
      D: row.optionD,
    };
    const correctAnswer = optionMap[row.correctOption] || row.optionA;
    questions.push({
      id: `q-custom-${row.id}`,
      type: "custom",
      prompt: row.prompt,
      imageUrl: row.imageUrl || undefined,
      quoteText: row.quoteText || undefined,
      options: shuffle([row.optionA, row.optionB, row.optionC, row.optionD]),
      correctAnswer,
      explanation:
        row.explanation || `Jawaban yang benar adalah ${correctAnswer}.`,
    });
  }

  // 2. Top up to 10 questions with auto-generated hero questions if needed
  const remaining = Math.max(0, 10 - questions.length);
  if (remaining > 0) {
    const { items: allHeroes } = getPublicHeroes();
    const withPhotoAndQuote = allHeroes.filter((h) => h.hasPhoto && h.quote.length > 25);
    const withPhoto = allHeroes.filter((h) => h.hasPhoto);
    const autoQuestions: QuizQuestion[] = [];
    const usedIds = new Set<number>();

    // Up to 4 Quote-based questions
    for (const hero of shuffle(withPhotoAndQuote).slice(0, 4)) {
      usedIds.add(hero.id);
      const distractors = shuffle(allHeroes.filter((h) => h.id !== hero.id))
        .slice(0, 3)
        .map((h) => h.nama);
      autoQuestions.push({
        id: `q-quote-${hero.id}`,
        type: "quote",
        prompt: "Siapakah Pahlawan Nasional yang menyampaikan kutipan bersejarah berikut?",
        quoteText: hero.quote,
        options: shuffle([hero.nama, ...distractors]),
        correctAnswer: hero.nama,
        explanation: `${hero.nama}${hero.julukan ? ` (${hero.julukan})` : ""} berasal dari ${hero.provinsi} dan ditetapkan melalui SK ${hero.noSk || hero.tahunSk || "-"}.`,
      });
    }

    // Up to 4 Portrait photo questions
    for (const hero of shuffle(withPhoto.filter((h) => !usedIds.has(h.id))).slice(0, 4)) {
      usedIds.add(hero.id);
      const distractors = shuffle(withPhoto.filter((h) => h.id !== hero.id))
        .slice(0, 3)
        .map((h) => h.nama);
      autoQuestions.push({
        id: `q-photo-${hero.id}`,
        type: "photo",
        prompt: "Kenali potret Pahlawan Nasional Republik Indonesia berikut ini:",
        imageUrl: hero.fotoUrl,
        options: shuffle([hero.nama, ...distractors]),
        correctAnswer: hero.nama,
        explanation: `Ini adalah potret ${hero.nama} dari ${hero.provinsi}.${hero.julukan ? ` Beliau dikenal sebagai "${hero.julukan}".` : ""}`,
      });
    }

    // Up to 2 Province questions
    const provinces = Array.from(new Set(allHeroes.map((h) => h.provinsi).filter(Boolean)));
    for (const hero of shuffle(allHeroes.filter((h) => !usedIds.has(h.id) && h.provinsi)).slice(0, 2)) {
      const distractors = shuffle(provinces.filter((p) => p !== hero.provinsi)).slice(0, 3);
      autoQuestions.push({
        id: `q-prov-${hero.id}`,
        type: "province",
        prompt: `Dari provinsi manakah Pahlawan Nasional "${hero.nama}" berasal?`,
        imageUrl: hero.hasPhoto ? hero.fotoUrl : undefined,
        options: shuffle([hero.provinsi, ...distractors]),
        correctAnswer: hero.provinsi,
        explanation: `${hero.nama} tercatat sebagai Pahlawan Nasional asal ${hero.provinsi} (SK Tahun ${hero.tahunSk || "-"}).`,
      });
    }

    questions.push(...shuffle(autoQuestions).slice(0, remaining));
  }

  return NextResponse.json({ questions: shuffle(questions) });
}
