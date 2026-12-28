"use client";

import { useEffect, useRef } from "react";
import { useNewYearSeason } from "@/lib/season";

const GOLDS = ["#feb60d", "#ffd36b", "#fff1c1", "#e9a400", "#ffffff"];

type Spark = { x: number; y: number; r: number; vy: number; phase: number; speed: number };
type Confetti = {
  x: number; y: number; vx: number; vy: number;
  w: number; h: number; angle: number; spin: number; flip: number; flipSpeed: number;
  color: string; round: boolean;
};
type Ember = { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string };

/* Sparkles, falling confetti and small gold fireworks, on a canvas over the hero only. */
export function NewYearSparkles() {
  const inSeason = useNewYearSeason();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!inSeason) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let nextFirework = 900;
    let sparks: Spark[] = [];
    let confetti: Confetti[] = [];
    let embers: Ember[] = [];

    function makeConfetti(x: number, y: number, vx: number, vy: number): Confetti {
      return {
        x, y, vx, vy,
        w: 6 + Math.random() * 6,
        h: 3 + Math.random() * 4,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.2,
        flip: Math.random() * Math.PI * 2,
        flipSpeed: 0.05 + Math.random() * 0.1,
        color: pick(GOLDS),
        round: Math.random() < 0.25,
      };
    }

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      width = canvas!.offsetWidth;
      height = canvas!.offsetHeight;
      canvas!.width = width * dpr;
      canvas!.height = height * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      sparks = Array.from({ length: Math.round(Math.min(170, width / 7)) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 3,
        vy: 0.1 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.4,
      }));

      confetti = Array.from({ length: Math.round(Math.min(130, width / 9)) }, () =>
        makeConfetti(Math.random() * width, Math.random() * height, (Math.random() - 0.5) * 0.6, 0.6 + Math.random() * 1.2)
      );
    }

    // Two confetti "cannons" from the bottom corners when the page opens.
    function openingBurst() {
      for (let i = 0; i < 70; i++) {
        const fromLeft = i % 2 === 0;
        const speed = 9 + Math.random() * 7;
        const angle = (fromLeft ? -60 : -120) * (Math.PI / 180) + (Math.random() - 0.5) * 0.6;
        confetti.push(
          makeConfetti(fromLeft ? 0 : width, height, Math.cos(angle) * speed, Math.sin(angle) * speed)
        );
      }
    }

    function firework() {
      const x = width * (0.15 + Math.random() * 0.7);
      const y = height * (0.12 + Math.random() * 0.35);
      const count = 46;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const speed = 2 + Math.random() * 2.2;
        embers.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 0, max: 55 + Math.random() * 25, color: pick(GOLDS) });
      }
    }

    // Draw one glowing sparkle once, then reuse it (much faster than a glow per sparkle).
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    const sctx = sprite.getContext("2d")!;
    const halo = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    halo.addColorStop(0, "rgba(255, 224, 138, 0.9)");
    halo.addColorStop(0.25, "rgba(254, 182, 13, 0.35)");
    halo.addColorStop(1, "rgba(254, 182, 13, 0)");
    sctx.fillStyle = halo;
    sctx.fillRect(0, 0, 64, 64);
    sctx.fillStyle = "#fff6d6";
    sctx.beginPath();
    sctx.moveTo(32, 4);
    sctx.quadraticCurveTo(32, 32, 60, 32);
    sctx.quadraticCurveTo(32, 32, 32, 60);
    sctx.quadraticCurveTo(32, 32, 4, 32);
    sctx.quadraticCurveTo(32, 32, 32, 4);
    sctx.fill();

    function render(t: number) {
      const dt = last ? Math.min((t - last) / 16.7, 3) : 1;
      last = t;
      ctx!.clearRect(0, 0, width, height);

      // Glowing twinkling sparkles
      ctx!.globalCompositeOperation = "lighter";
      for (const s of sparks) {
        if (!reduceMotion) {
          s.y -= s.vy * dt;
          if (s.y < -10) { s.y = height + 10; s.x = Math.random() * width; }
        }
        const twinkle = Math.pow(Math.abs(Math.sin((t / 1000) * s.speed + s.phase)), 3);
        const size = s.r * (5 + 6 * twinkle);
        ctx!.globalAlpha = 0.2 + 0.8 * twinkle;
        ctx!.drawImage(sprite, s.x - size / 2, s.y - size / 2, size, size);
      }

      // Firework embers
      for (const e of embers) {
        e.life += dt;
        e.vx *= 0.97; e.vy = e.vy * 0.97 + 0.04 * dt;
        e.x += e.vx * dt; e.y += e.vy * dt;
        ctx!.globalAlpha = Math.max(0, 1 - e.life / e.max);
        ctx!.fillStyle = e.color;
        ctx!.beginPath();
        ctx!.arc(e.x, e.y, 1.8, 0, Math.PI * 2);
        ctx!.fill();
      }
      embers = embers.filter((e) => e.life < e.max);

      // Confetti (no glow, normal blending)
      ctx!.globalCompositeOperation = "source-over";
      for (const c of confetti) {
        if (!reduceMotion) {
          c.vx *= 0.99;
          c.vy = Math.min(c.vy + 0.12 * dt, 2.2);
          c.x += (c.vx + Math.sin(t / 700 + c.flip) * 0.4) * dt;
          c.y += c.vy * dt;
          c.angle += c.spin * dt;
          c.flip += c.flipSpeed * dt;
          if (c.y > height + 20) {
            c.y = -20; c.x = Math.random() * width; c.vx = (Math.random() - 0.5) * 0.6; c.vy = 0.6 + Math.random();
          }
        }
        ctx!.save();
        ctx!.translate(c.x, c.y);
        ctx!.rotate(c.angle);
        ctx!.scale(1, Math.cos(c.flip)); // tumbling effect
        ctx!.globalAlpha = 0.9;
        ctx!.fillStyle = c.color;
        if (c.round) {
          ctx!.beginPath();
          ctx!.arc(0, 0, c.h, 0, Math.PI * 2);
          ctx!.fill();
        } else {
          ctx!.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        }
        ctx!.restore();
      }
      ctx!.globalAlpha = 1;

      if (!reduceMotion) {
        nextFirework -= dt * 16.7;
        if (nextFirework <= 0) { firework(); nextFirework = 1400 + Math.random() * 1600; }
        frame = requestAnimationFrame(render);
      }
    }

    resize();
    if (!reduceMotion) openingBurst();
    frame = requestAnimationFrame(render);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [inSeason]);

  if (!inSeason) return null;
  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}

/* Shimmering gold script "2027" with a soft glow behind it. */
export function NewYear2027() {
  const inSeason = useNewYearSeason();
  if (!inSeason) return null;

  return (
    <div className="relative mb-6">
      {/* soft pulsing light behind the number */}
      <div
        className="newyear-glow absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[22rem] h-[12rem] md:w-[36rem] md:h-[18rem] rounded-full pointer-events-none"
        aria-hidden="true"
      />
      <p className="newyear-rise relative font-script font-bold leading-none text-[6.5rem] md:text-[11rem]">
        <span className="newyear-gold">2027</span>
      </p>
      <p className="newyear-rise newyear-delay relative text-white text-xs sm:text-sm md:text-base uppercase tracking-[0.12em] sm:tracking-[0.25em] mt-2">
        A new year to unlock potential
      </p>
    </div>
  );
}