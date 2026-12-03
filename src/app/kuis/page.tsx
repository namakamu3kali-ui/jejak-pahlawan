"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  Check,
  CheckCircle2,
  Copy,
  Quote,
  RefreshCw,
  Share2,
  Sparkles,
  Trophy,
  XCircle,
} from "lucide-react";

interface QuizQuestion {
  id: string;
  type: "quote" | "photo" | "province" | "sk";
  prompt: string;
  imageUrl?: string;
  quoteText?: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export default function KuisSejarahPage() {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [copied, setCopied] = useState(false);

  const loadQuiz = async () => {
    setLoading(true);
    setIdx(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
    try {
      const res = await fetch("/api/quiz", { cache: "no-store" });
      const data = await res.json();
      setQuestions(data.questions || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuiz();
  }, []);

  const current = questions[idx];

  const handleAnswer = (opt: string) => {
    if (selected || !current) return;
    setSelected(opt);
    if (opt === current.correctAnswer) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (idx + 1 >= questions.length) {
      setFinished(true);
    } else {
      setIdx((i) => i + 1);
      setSelected(null);
    }
  };

  const pct = questions.length ? Math.round((score / questions.length) * 100) : 0;
  const rank =
    pct >= 90
      ? "Mahaguru Sejarah Nusantara"
      : pct >= 70
      ? "Sejarawan Muda Berprestasi"
      : pct >= 50
      ? "Penjelajah Jejak Pahlawan"
      : "Pelajar Sejarah Pemula";

  const shareSummary = `Saya meraih skor ${score}/${questions.length} (${pct}%) dengan predikat "${rank}" di Kuis Tebak Pahlawan Nasional — Jejak Pahlawan Indonesia! Uji wawasanmu di sini:`;

  const copyScore = async () => {
    try {
      await navigator.clipboard.writeText(
        `${shareSummary} ${typeof window !== "undefined" ? window.location.href : ""}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="bg-cream-50">
      <section className="bg-gradient-to-b from-[#D7EEF8] via-[#EEF8FC] to-cream-50 border-b-2 border-slate-200/80 py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-3.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-joy-greenLight border-2 border-joy-green text-joy-greenDark text-xs font-extrabold shadow-sm">
            <Sparkles className="w-3.5 h-3.5" /> Permainan Edukasi Sejarah
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-navy-900">
            Kuis Tebak <span className="text-joy-greenDark">Pahlawan Nasional</span>
          </h1>
          <p className="text-sm sm:text-base text-navy-700 font-semibold max-w-xl mx-auto leading-relaxed">
            Soal diacak langsung dari data Pahlawan Nasional: tebak tokoh dari fotonya, kutipan
            asli, hingga provinsi asalnya!
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        {loading ? (
          <div className="card-playful p-12 text-center">
            <p className="font-display font-bold text-lg text-navy-800">
              Menyiapkan soal acak Pahlawan Nasional...
            </p>
          </div>
        ) : finished ? (
          <div className="rounded-[2rem] bg-gradient-to-br from-[#D7EEF8] via-white to-joy-yellowLight border-[3px] border-b-[8px] border-joy-yellow p-8 sm:p-12 text-center space-y-6 shadow-xl">
            <div className="w-20 h-20 rounded-3xl bg-joy-yellow text-navy-900 border-2 border-b-4 border-joy-yellowDark flex items-center justify-center mx-auto shadow-md">
              <Trophy className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <div className="inline-block px-3.5 py-1 rounded-full bg-joy-greenLight text-joy-greenDark text-xs font-extrabold uppercase tracking-wider">
                Sertifikat Skor Kuis Sejarah
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900">{rank}</h2>
              <p className="text-lg font-bold text-navy-700">
                Skor Akhir:{" "}
                <strong className="text-joy-red text-2xl">
                  {score} / {questions.length}
                </strong>{" "}
                ({pct}%)
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `${shareSummary} ${typeof window !== "undefined" ? window.location.href : ""}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-3d-green px-5 py-2.5 text-sm"
              >
                <Share2 className="w-4 h-4" /> Bagikan ke WhatsApp
              </a>
              <button
                type="button"
                onClick={copyScore}
                className="btn-3d-white px-5 py-2.5 text-sm"
              >
                {copied ? <Check className="w-4 h-4 text-joy-greenDark" /> : <Copy className="w-4 h-4" />}
                {copied ? "Skor Disalin!" : "Salin Teks Skor"}
              </button>
              <button
                type="button"
                onClick={loadQuiz}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#E6C36A] hover:bg-[#f0d17f] text-[#141715] text-sm font-bold rounded-full"
              >
                <RefreshCw className="w-4 h-4" /> Main Lagi (Soal Baru)
              </button>
            </div>

            <div className="pt-4 border-t border-white/10">
              <Link href="/pahlawan" className="text-xs text-[#E6C36A] hover:underline">
                Pelajari lebih lanjut di Direktori Pahlawan Nasional &rarr;
              </Link>
            </div>
          </div>
        ) : current ? (
          <div className="bg-[#F6F7F5] border border-neutral-200/80 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
            {/* Progress Header */}
            <div className="flex items-center justify-between text-xs font-bold text-neutral-500">
              <span>
                SOAL {idx + 1} DARI {questions.length}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-neutral-200 text-crimson-800">
                <Award className="w-4 h-4" /> Skor: {score}
              </span>
            </div>
            <div className="w-full h-2 bg-neutral-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-crimson-800 rounded-full transition-all duration-300"
                style={{ width: `${((idx + 1) / questions.length) * 100}%` }}
              />
            </div>

            <h2 className="font-sans text-xl sm:text-2xl font-bold text-[#141715]">
              {current.prompt}
            </h2>

            {/* Visual Clue: Quote or Portrait */}
            {current.quoteText && (
              <div className="bg-white border border-neutral-200 p-6 rounded-2xl flex gap-3 shadow-sm">
                <Quote className="w-6 h-6 text-[#C99A42] shrink-0 mt-1" />
                <p className="font-editorial italic text-lg text-[#141715] leading-relaxed">
                  &ldquo;{current.quoteText}&rdquo;
                </p>
              </div>
            )}

            {current.imageUrl && (
              <div className="flex justify-center">
                <img
                  src={current.imageUrl}
                  alt="Potret Pahlawan Kuis"
                  className="w-48 h-60 object-cover object-top rounded-2xl border-2 border-white shadow-md"
                />
              </div>
            )}

            {/* Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {current.options.map((opt) => {
                const isCorrect = opt === current.correctAnswer;
                const isSelected = opt === selected;
                let style =
                  "bg-white border-neutral-200 hover:border-crimson-800 hover:shadow-sm text-[#141715]";
                if (selected) {
                  if (isCorrect) style = "bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold";
                  else if (isSelected) style = "bg-crimson-100 border-crimson-700 text-crimson-900";
                  else style = "bg-white/60 border-neutral-200 text-neutral-400";
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(selected)}
                    onClick={() => handleAnswer(opt)}
                    className={`p-4 text-left text-sm rounded-xl border transition-all flex items-center justify-between gap-2 ${style}`}
                  >
                    <span>{opt}</span>
                    {selected && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />}
                    {selected && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-crimson-700 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {/* Feedback & Next */}
            {selected && (
              <div className="bg-white border border-neutral-200 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                <p className="text-sm text-neutral-700 leading-relaxed">{current.explanation}</p>
                <button
                  type="button"
                  onClick={handleNext}
                  className="shrink-0 px-6 py-2.5 bg-[#141715] hover:bg-crimson-800 text-white text-xs font-bold rounded-full transition-colors"
                >
                  {idx + 1 >= questions.length ? "Lihat Hasil Akhir" : "Soal Berikutnya →"}
                </button>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
