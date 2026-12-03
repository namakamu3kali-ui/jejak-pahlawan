"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Adapted from ThreeUI `woven-cloth` (Washi / Atelier Linen).
 * Renders a subtle, tactile Three.js WebGL woven parchment-and-gold cloth
 * drifting gently behind the editorial Hero section.
 */
export default function WovenClothHeroBg() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      return;
    }

    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 600;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 0, 4.2);

    const uniforms = {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uColorBase: { value: new THREE.Color("#F6EFE2") },
      uColorFold: { value: new THREE.Color("#E5D5B7") },
      uColorGold: { value: new THREE.Color("#C99A42") },
      uColorCrimson: { value: new THREE.Color("#7A1C28") },
    };

    const vertexShader = `
      uniform float uTime;
      uniform vec2 uPointer;
      varying vec2 vUv;
      varying float vWave;

      void main() {
        vUv = uv;
        vec3 pos = position;
        float dist = distance(uv, uPointer);
        float ripple = sin(pos.x * 1.4 + uTime * 0.7) * 0.12
                     + cos(pos.y * 1.9 - uTime * 0.55) * 0.08
                     + sin((pos.x + pos.y) * 2.2 + uTime * 0.45) * 0.05;
        float pointerLift = exp(-dist * 3.2) * 0.16;
        pos.z += ripple + pointerLift;
        vWave = ripple + pointerLift;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `;

    const fragmentShader = `
      uniform vec3 uColorBase;
      uniform vec3 uColorFold;
      uniform vec3 uColorGold;
      uniform vec3 uColorCrimson;
      varying vec2 vUv;
      varying float vWave;

      void main() {
        // Fine museum-linen weave micro-texture (subtle for crisp typography contrast)
        float warp = sin(vUv.x * 520.0) * 0.5 + 0.5;
        float weft = sin(vUv.y * 340.0) * 0.5 + 0.5;
        float weave = mix(warp, weft, 0.5) * 0.022;

        // Soft fold lighting
        float foldFactor = clamp(0.54 + vWave * 1.9, 0.0, 1.0);
        vec3 col = mix(uColorFold, uColorBase, foldFactor);

        // Subtle gold highlight along wave crests
        float crest = smoothstep(0.08, 0.24, vWave);
        col = mix(col, uColorGold, crest * 0.11);

        // Delicate crimson atelier selvedge accent near left/right margins
        float selvedge = smoothstep(0.96, 1.0, vUv.x) + smoothstep(0.04, 0.0, vUv.x);
        col = mix(col, uColorCrimson, clamp(selvedge, 0.0, 1.0) * 0.10);

        col -= weave;
        gl_FragColor = vec4(col, 0.62);
      }
    `;

    const geometry = new THREE.PlaneGeometry(9.5, 5.2, 56, 36);
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let rafId = 0;
    const targetPointer = new THREE.Vector2(0.5, 0.5);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetPointer.x = (e.clientX - rect.left) / rect.width;
      targetPointer.y = 1 - (e.clientY - rect.top) / rect.height;
    };

    const onResize = () => {
      const w = container.clientWidth || 1200;
      const h = container.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    const animate = () => {
      uniforms.uPointer.value.lerp(targetPointer, 0.05);
      if (!prefersReducedMotion) {
        uniforms.uTime.value = clock.getElapsedTime();
      }
      renderer.render(scene, camera);
      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(animate);
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-85"
    />
  );
}
