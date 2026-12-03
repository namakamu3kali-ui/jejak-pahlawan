import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PwaInstallPrompt from "@/components/PwaInstallPrompt";
import { getSiteSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: "#1CB0F6",
  width: "device-width",
  initialScale: 1,
};

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fredoka",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Jejak Pahlawan — Petualangan Seru Mengenal Pahlawan Indonesia!",
    template: "%s | Jejak Pahlawan Indonesia",
  },
  description:
    "Portal belajar sejarah yang seru, ceria, dan ramah anak & keluarga! Kenalan dengan Pahlawan Nasional Indonesia, main kuis tebak pahlawan, dan jelajahi cerita seru Nusantara.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Jejak Pahlawan",
  },
  icons: {
    icon: "/icons/logo-jejak-pahlawan.png",
    apple: "/icons/icon-512.png",
  },
  keywords: [
    "Pahlawan Nasional Indonesia",
    "Belajar Sejarah Anak",
    "Kuis Pahlawan",
    "Sejarah Indonesia Seru",
    "Ensiklopedia Pahlawan Anak",
    "Kurikulum Merdeka Sejarah",
  ],
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Jejak Pahlawan Indonesia",
    title: "Jejak Pahlawan — Petualangan Seru Mengenal Pahlawan Indonesia!",
    description:
      "Yuk kenalan dengan para Pahlawan Nasional Indonesia lewat profil interaktif, cerita seru, dan kuis asyik untuk anak dan keluarga!",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = getSiteSettings();
  return (
    <html lang="id" className={`${fredoka.variable} ${nunito.variable}`}>
      <body className="font-sans antialiased min-h-screen flex flex-col bg-cream-50 text-navy-900 selection:bg-joy-yellow selection:text-navy-900">
        <Navbar settings={settings} />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} />
        <PwaInstallPrompt />
      </body>
    </html>
  );
}
