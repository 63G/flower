"use client";

import { useEffect, useRef } from "react";
import type { Choice } from "@/config/experience";
import type { Scene } from "@/types";

type Props = {
  scene: Scene;
  palette: Choice["palette"];
  intensity: number;
  reducedMotion: boolean;
};

type Particle = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  kind: number;
};

export function AtmosphereCanvas({ scene, palette, intensity, reducedMotion }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const paletteRef = useRef(palette);
  const sceneRef = useRef(scene);

  useEffect(() => {
    paletteRef.current = palette;
    sceneRef.current = scene;
  }, [palette, scene]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let raf = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = reducedMotion ? 42 : Math.round(95 + intensity * 28);
      particlesRef.current = Array.from({ length: count }, () => makeParticle(window.innerWidth, window.innerHeight));
    };

    const draw = () => {
      const { width, height } = canvas.getBoundingClientRect();
      frame += reducedMotion ? 0.18 : 1;
      ctx.clearRect(0, 0, width, height);

      const bg = ctx.createRadialGradient(width * 0.5, height * 0.58, 0, width * 0.5, height * 0.58, Math.max(width, height));
      bg.addColorStop(0, paletteRef.current.mist);
      bg.addColorStop(0.48, "rgba(10, 12, 20, .08)");
      bg.addColorStop(1, "rgba(0, 0, 0, .72)");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      for (const p of particlesRef.current) {
        const speed = sceneRef.current === "constellation" ? 1.55 : sceneRef.current === "release" ? 2.25 : 1;
        p.x += p.vx * speed + Math.sin((frame + p.y) * 0.006) * 0.12;
        p.y += p.vy * speed;
        if (p.y < -20 || p.x < -30 || p.x > width + 30) Object.assign(p, makeParticle(width, height, true));

        const twinkle = Math.sin(frame * 0.045 + p.x * 0.02) * 0.22 + 0.78;
        ctx.beginPath();
        ctx.fillStyle = p.kind > 0.86 ? paletteRef.current.accent : `rgba(255, 239, 205, ${p.alpha * twinkle})`;
        ctx.shadowBlur = p.kind > 0.86 ? 18 : 7;
        ctx.shadowColor = paletteRef.current.accent;
        ctx.arc(p.x, p.y, p.r * (p.kind > 0.86 ? 1.35 : 1), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.shadowBlur = 0;
      if (!reducedMotion) raf = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [intensity, reducedMotion]);

  return <canvas ref={canvasRef} aria-hidden className="fixed inset-0 z-0" />;
}

function makeParticle(width: number, height: number, fromBottom = false): Particle {
  const kind = Math.random();
  return {
    x: Math.random() * width,
    y: fromBottom ? height + Math.random() * 80 : Math.random() * height,
    r: kind > 0.86 ? 1.5 + Math.random() * 2.6 : 0.4 + Math.random() * 1.25,
    vx: -0.22 + Math.random() * 0.44,
    vy: -(0.18 + Math.random() * 0.52),
    alpha: 0.16 + Math.random() * 0.68,
    kind
  };
}
