"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Award,
  BookOpen,
  FolderOpen,
  Gamepad2,
  Home,
  Menu,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import type { SiteSettings } from "@/lib/types";

const NAV_ITEMS = [
  {
    href: "/",
    label: "Beranda",
    icon: Home,
    activeClass: "bg-joy-blueLight text-joy-blueDark border-joy-blue",
    iconColor: "text-joy-blue",
  },
  {
    href: "/pahlawan",
    label: "Pahlawan Nasional",
    icon: Award,
    activeClass: "bg-joy-redLight text-joy-redDark border-joy-red",
    iconColor: "text-joy-red",
  },
  {
    href: "/berita",
    label: "Cerita",
    icon: BookOpen,
    activeClass: "bg-joy-orangeLight text-joy-orangeDark border-joy-orange",
    iconColor: "text-joy-orange",
  },
  {
    href: "/arsip",
    label: "Arsip",
    icon: FolderOpen,
    activeClass: "bg-joy-purpleLight text-joy-purpleDark border-joy-purple",
    iconColor: "text-joy-purpleDark",
  },
  {
    href: "/toko",
    label: "Toko",
    icon: ShoppingBag,
    activeClass: "bg-joy-yellowLight text-joy-yellowDark border-joy-yellow",
    iconColor: "text-joy-orange",
  },
];

export default function Navbar({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b-2 border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[74px] flex items-center justify-between gap-3">
        {/* Left Playful Logo */}
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <div className="w-11 h-11 rounded-2xl bg-joy-red border-2 border-b-4 border-joy-redDark text-white flex items-center justify-center shadow-sm overflow-hidden group-hover:-rotate-6 group-hover:scale-105 transition-transform">
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={`${settings.siteName} ${settings.siteAccent}`}
                className="w-full h-full object-contain bg-white p-1"
              />
            ) : (
              <Sparkles className="w-5 h-5" />
            )}
          </div>
          <div className="leading-tight">
            <div className="font-display font-bold text-lg sm:text-xl tracking-tight text-navy-900">
              {settings.siteName}{" "}
              <span className="text-joy-red">{settings.siteAccent}</span>
            </div>
            <div className="text-[11px] font-bold text-navy-500 hidden sm:block">
              Petualangan Sejarah Anak &amp; Keluarga
            </div>
          </div>
        </Link>

        {/* Center Playful Pill Navigation */}
        <nav className="hidden lg:flex items-center gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-extrabold rounded-2xl border-2 transition-all ${
                  active
                    ? `${item.activeClass} border-b-4 -translate-y-0.5`
                    : "border-transparent text-navy-700 hover:bg-slate-100 hover:text-navy-900"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "" : item.iconColor}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Playful CTA + Subtle Admin Button */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <Link
            href="/kuis"
            className="btn-3d-green px-4 py-2 text-xs uppercase tracking-wider"
          >
            <Gamepad2 className="w-4 h-4" />
            Main Kuis!
          </Link>
          <Link
            href="/admin"
            title="Panel Admin"
            className="w-10 h-10 rounded-2xl border-2 border-b-4 border-slate-200 bg-white hover:bg-slate-100 text-navy-700 hover:text-navy-900 flex items-center justify-center transition-all active:translate-y-0.5 active:border-b-2"
          >
            <ShieldCheck className="w-4 h-4" />
          </Link>
        </div>

        {/* Mobile Menu Buttons */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/kuis"
            className="btn-3d-green px-3 py-1.5 text-xs"
          >
            <Gamepad2 className="w-4 h-4" />
            Kuis
          </Link>
          <button
            onClick={() => setOpen((v) => !v)}
            className="w-10 h-10 rounded-2xl border-2 border-b-4 border-slate-200 bg-white text-navy-900 flex items-center justify-center active:translate-y-0.5 active:border-b-2"
            aria-label="Buka Menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {open && (
        <div className="lg:hidden border-t-2 border-slate-200 bg-cream-50 px-4 py-4 space-y-2 shadow-xl">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 text-base font-extrabold rounded-2xl border-2 transition-colors ${
                  active
                    ? `${item.activeClass} border-b-4`
                    : "bg-white border-slate-200 text-navy-800 hover:bg-slate-50"
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? "" : item.iconColor}`} />
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/admin"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-2xl border-2 border-dashed border-slate-300 text-navy-600 hover:bg-white"
          >
            <ShieldCheck className="w-4 h-4" />
            Panel Admin (Guru &amp; Kurator)
          </Link>
        </div>
      )}
    </header>
  );
}
