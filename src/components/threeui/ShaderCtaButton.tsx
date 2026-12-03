"use client";

import Link from "next/link";
import { useState } from "react";

interface ShaderCtaButtonProps {
  href: string;
  children: React.ReactNode;
  variant?: "crimson" | "gold";
  className?: string;
}

/**
 * Adapted from ThreeUI `shader-buttons` / `lumen-cta`.
 * Luminous interactive shader-rim button with cursor-reactive golden sheen
 * and tactile press response, tuned for our editorial magazine palette.
 */
export default function ShaderCtaButton({
  href,
  children,
  variant = "crimson",
  className = "",
}: ShaderCtaButtonProps) {
  const [coords, setCoords] = useState({ x: 50, y: 50 });
  const [hovered, setHovered] = useState(false);

  const handleMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setCoords({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  const baseBg =
    variant === "gold"
      ? "bg-parchment-50 text-crimson-900 border-gold-500/60"
      : "bg-crimson-800 text-parchment-50 border-gold-500/40";

  const glowColor =
    variant === "gold"
      ? "rgba(201, 154, 66, 0.36)"
      : "rgba(242, 226, 191, 0.28)";

  return (
    <Link
      href={href}
      onMouseMove={handleMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`group relative inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-sm border font-semibold text-sm overflow-hidden shadow-md transition-transform duration-150 active:scale-[0.98] ${baseBg} ${className}`}
    >
      {/* Dynamic cursor-tracked shader glow */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(140px circle at ${coords.x}% ${coords.y}%, ${glowColor}, transparent 70%)`,
        }}
      />
      {/* Subtle luminous top specular edge */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-gold-200/80 to-transparent"
      />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </Link>
  );
}
