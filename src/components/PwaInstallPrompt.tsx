"use client";

import { useEffect, useState } from "react";
import { Download, Smartphone, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Register service worker for PWA installability & offline shell
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  if (!deferredPrompt || dismissed) return null;

  const handleInstall = async () => {
    try {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
    } finally {
      setDeferredPrompt(null);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-sm z-50 bg-[#111714] text-white border border-white/15 rounded-2xl p-4 shadow-2xl flex items-center gap-3.5">
      <div className="w-10 h-10 rounded-xl bg-[#E6C36A] text-[#141715] flex items-center justify-center shrink-0">
        <Smartphone className="w-5 h-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-xs font-bold text-white">Pasang Aplikasi Jejak Pahlawan</div>
        <div className="text-[11px] text-neutral-300">
          Buka lebih cepat langsung dari layar utama HP Anda.
        </div>
      </div>
      <button
        type="button"
        onClick={handleInstall}
        className="shrink-0 inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-[#E6C36A] hover:bg-[#f0d17f] text-[#141715] text-xs font-bold transition-colors"
      >
        <Download className="w-3.5 h-3.5" /> Pasang
      </button>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Tutup banner install"
        className="text-neutral-400 hover:text-white p-1"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
