import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { usePointerModality } from "../hooks/usePointerModality";
import "./AtmosphereBackground.css";

/** CSS aurora + lightweight canvas particles / stylized aircraft trails. */
export function AtmosphereBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();
  const { lightweight } = usePointerModality();

  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    // Cap DPR on mobile for fill-rate
    const dpr = Math.min(window.devicePixelRatio || 1, lightweight ? 1.25 : 2);

    type Particle = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      a: number;
      kind: "dot" | "plane";
    };

    let particles: Particle[] = [];

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const density = lightweight ? 48000 : 22000;
      const max = lightweight ? 28 : 70;
      const count = Math.min(max, Math.floor((w * h) / density));
      particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * (lightweight ? 0.2 : 0.35),
        vy: (Math.random() - 0.5) * (lightweight ? 0.15 : 0.25) - 0.05,
        r: Math.random() * 1.8 + 0.4,
        a: Math.random() * 0.45 + 0.15,
        kind: !lightweight && i % 11 === 0 ? "plane" : "dot",
      }));
    };

    const drawPlane = (p: Particle) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(Math.atan2(p.vy, p.vx));
      ctx.globalAlpha = p.a * 0.9;
      ctx.fillStyle = "#00a3e0";
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(-8, 4);
      ctx.lineTo(-5, 0);
      ctx.lineTo(-8, -4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20;
        if (p.y > h + 20) p.y = -20;

        if (p.kind === "plane") {
          drawPlane(p);
        } else {
          ctx.beginPath();
          ctx.fillStyle = `rgba(0, 163, 224, ${p.a})`;
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener("resize", resize);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [reduced, lightweight]);

  return (
    <div
      className={`atmosphere ${lightweight ? "atmosphere--lite" : ""}`}
      aria-hidden="true"
    >
      <div className="atmosphere__aurora atmosphere__aurora--a" />
      <div className="atmosphere__aurora atmosphere__aurora--b" />
      {!lightweight && (
        <div className="atmosphere__aurora atmosphere__aurora--c" />
      )}
      <div className="atmosphere__grain" />
      {!reduced && <canvas ref={canvasRef} className="atmosphere__canvas" />}
    </div>
  );
}
