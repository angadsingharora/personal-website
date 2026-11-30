"use client";

import { useEffect, useRef, type ReactNode } from "react";

/* Liquid cursor reveal. `children` is a copy of whatever sits underneath,
   rendered in the opposite theme (.theme-flip) and laid exactly on top.
   The copy is masked by a handful of soft radial gradients that trail the
   cursor; an SVG filter on the wrapper then thresholds the alpha, so the
   soft blobs fuse into one hard-edged, gooey pool with an accent rim.

   Mouse only, and off under prefers-reduced-motion. The copy is inert and
   click-through, so links and selection still hit the real content. */

const CHAIN = 10; // blobs in the trail behind the cursor
const MAX_DROPS = 14;
const EDGE = 0.56; // visible radius as a fraction of the gradient radius

type Point = { x: number; y: number; vx: number; vy: number };
type Drop = Point & { r: number; life: number };

export function LiquidReveal({ children }: { children: ReactNode }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const layer = layerRef.current;
    if (!wrap || !layer) return;
    layer.setAttribute("inert", "");

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduce.matches) return;

    const chain: Point[] = Array.from({ length: CHAIN }, () => ({ x: 0, y: 0, vx: 0, vy: 0 }));
    const drops: Drop[] = [];
    let cx = 0;
    let cy = 0;
    let hasPointer = false;
    let inside = false;
    let placed = false;
    let scale = 0;
    let scaleV = 0;
    let radius = 0;
    let raf = 0;
    let last = 0;

    const spawn = (x: number, y: number, vx: number, vy: number, r: number) => {
      if (drops.length >= MAX_DROPS) drops.shift();
      drops.push({ x, y, vx, vy, r, life: 1 });
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min((now - (last || now)) / 16.67, 3) || 1;
      last = now;

      const rect = wrap.getBoundingClientRect();
      const tx = cx - rect.left;
      const ty = cy - rect.top;
      inside = hasPointer && tx > 0 && tx < rect.width && ty > 0 && ty < rect.height;

      if (inside && !placed) {
        for (const p of chain) Object.assign(p, { x: tx, y: ty, vx: 0, vy: 0 });
        placed = true;
        wrap.style.visibility = "visible";
      }

      // Pool grows in / drains out on a slightly underdamped spring.
      scaleV += ((inside ? 1 : 0) - scale) * 0.09 * dt;
      scaleV *= Math.pow(0.74, dt);
      scale = Math.max(0, scale + scaleV * dt);

      const head = chain[0];
      if (inside) {
        head.vx += (tx - head.x) * 0.16 * dt;
        head.vy += (ty - head.y) * 0.16 * dt;
      }
      const damp = Math.pow(0.66, dt);
      head.vx *= damp;
      head.vy *= damp;
      head.x += head.vx * dt;
      head.y += head.vy * dt;
      for (let i = 1; i < CHAIN; i++) {
        const k = 1 - Math.pow(1 - (0.36 - i * 0.024), dt);
        chain[i].x += (chain[i - 1].x - chain[i].x) * k;
        chain[i].y += (chain[i - 1].y - chain[i].y) * k;
      }

      const speed = Math.hypot(head.vx, head.vy);
      radius += (84 + Math.min(speed * 1.5, 56) - radius) * (1 - Math.pow(0.85, dt));

      // Fast strokes shed droplets that drip and evaporate.
      if (inside && speed > 16 && Math.random() < 0.3 * dt) {
        const from = chain[2 + Math.floor(Math.random() * 4)];
        spawn(
          from.x,
          from.y,
          head.vx * 0.12 + (Math.random() - 0.5) * 5,
          head.vy * 0.12 + (Math.random() - 0.5) * 5,
          16 + Math.random() * 20
        );
      }
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.vy += 0.16 * dt;
        d.vx *= Math.pow(0.95, dt);
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.life -= 0.013 * dt;
        if (d.life <= 0) drops.splice(i, 1);
      }

      const t = now * 0.0021;
      const parts: string[] = [];
      const blob = (x: number, y: number, visible: number) => {
        const r = visible / EDGE;
        if (r < 2) return;
        parts.push(
          `radial-gradient(circle ${r.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px,#000,transparent)`
        );
      };
      for (let i = 0; i < CHAIN; i++) {
        const taper = 1 - (0.66 * i) / (CHAIN - 1);
        const wob = 7 * scale;
        blob(
          chain[i].x + Math.sin(t + i * 1.7) * wob,
          chain[i].y + Math.cos(t * 1.3 + i * 2.1) * wob,
          radius * taper * scale * (1 + 0.05 * Math.sin(t * 1.6 + i))
        );
      }
      for (const d of drops) blob(d.x, d.y, d.r * Math.sqrt(d.life));

      const mask = parts.length ? parts.join(",") : "linear-gradient(transparent,transparent)";
      layer.style.setProperty("-webkit-mask-image", mask);
      layer.style.setProperty("mask-image", mask);

      if (!inside && scale < 0.004 && Math.abs(scaleV) < 0.004 && drops.length === 0) {
        wrap.style.visibility = "hidden";
        placed = false;
        scale = scaleV = 0;
        last = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      cx = e.clientX;
      cy = e.clientY;
      hasPointer = true;
      kick();
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "touch" || !inside) return;
      const rect = wrap.getBoundingClientRect();
      const n = 7;
      const spin = Math.random() * Math.PI;
      for (let i = 0; i < n; i++) {
        const a = spin + (i / n) * Math.PI * 2;
        const v = 5 + Math.random() * 5;
        spawn(e.clientX - rect.left, e.clientY - rect.top, Math.cos(a) * v, Math.sin(a) * v - 2, 20 + Math.random() * 18);
      }
      kick();
    };
    const onGone = () => {
      hasPointer = false;
      kick();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("blur", onGone);
    document.documentElement.addEventListener("pointerleave", onGone);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("blur", onGone);
      document.documentElement.removeEventListener("pointerleave", onGone);
      wrap.style.visibility = "hidden";
    };
  }, []);

  return (
    <>
      <svg aria-hidden="true" width="0" height="0" className="pointer-events-none absolute">
        <filter id="liquid-reveal" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          {/* Hard edge where the summed mask alpha crosses ~0.44. */}
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 36 -16"
            result="body"
          />
          {/* Same shape cut slightly wider, flooded with the accent: the rim. */}
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 36 -15.2"
            result="wide"
          />
          <feFlood style={{ floodColor: "rgb(var(--accent))" }} />
          <feComposite in2="wide" operator="in" result="rim" />
          <feMerge>
            <feMergeNode in="rim" />
            <feMergeNode in="body" />
          </feMerge>
        </filter>
      </svg>
      <div
        ref={wrapRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute inset-0 select-none"
        style={{ filter: "url(#liquid-reveal)" }}
      >
        <div ref={layerRef} className="liquid-layer theme-flip absolute inset-0 bg-paper text-ink">
          {children}
        </div>
      </div>
    </>
  );
}
