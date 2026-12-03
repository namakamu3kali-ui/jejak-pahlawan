"use client";

import { useEffect, useRef } from "react";

interface ParallaxHeroBackdropProps {
  imageUrl: string;
}

/**
 * Interactive 3D Mouse + Scroll Parallax backdrop for the Hero section.
 * Smoothly interpolates pointer coordinates into 3D perspective tilt & shift,
 * plus scroll-linked vertical parallax, while keeping text contrast razor-sharp.
 */
export default function ParallaxHeroBackdrop({ imageUrl }: ParallaxHeroBackdropProps) {
  const layerRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let scrollY = window.scrollY || 0;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2; // -1..1
      const ny = (e.clientY / window.innerHeight - 0.5) * 2; // -1..1
      targetX = nx;
      targetY = ny;
    };

    const onScroll = () => {
      scrollY = Math.min(window.scrollY || 0, 700);
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;

      if (layerRef.current) {
        const tx = -currentX * 22;
        const ty = -currentY * 14 + scrollY * 0.22;
        const rx = currentY * 3.2;
        const ry = -currentX * 4.2;
        layerRef.current.style.transform = `perspective(1200px) translate3d(${tx.toFixed(
          2
        )}px, ${ty.toFixed(2)}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(
          2
        )}deg) scale(1.12)`;
      }

      if (glowRef.current) {
        const gx = 55 + currentX * 18;
        const gy = 45 + currentY * 14;
        glowRef.current.style.background = `radial-gradient(620px circle at ${gx.toFixed(
          1
        )}% ${gy.toFixed(1)}%, rgba(230, 195, 106, 0.22), transparent 60%)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* 3D Parallax Image Layer */}
      <div
        ref={layerRef}
        className="absolute inset-0 will-change-transform"
        style={{
          transform: "perspective(1200px) scale(1.12)",
          transformOrigin: "center center",
        }}
      >
        <img
          src={imageUrl}
          alt=""
          className="w-full h-full object-cover object-center opacity-85"
        />
      </div>

      {/* Dynamic Warm Sunlight / Fire Ember Glow following cursor */}
      <div ref={glowRef} className="absolute inset-0 mix-blend-screen opacity-80" />

      {/* Editorial Contrast Scrim: Strong on Left for Headline, Vivid on Center-Right for Artwork */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0C120F]/92 via-[#111714]/65 to-[#111714]/25" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#111714] via-transparent to-[#0C120F]/35" />
    </div>
  );
}
