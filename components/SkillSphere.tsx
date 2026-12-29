"use client";

import { useAnimationFrame, useReducedMotion } from "motion/react";
import { useRef } from "react";
import { icons } from "@/lib/icons";

const names = Object.keys(icons);
// Spread the icons evenly over a ball with a golden-angle spiral.
const places = names.map((_, i) => {
  const y = 1 - ((i + 0.5) / names.length) * 2;
  const ring = Math.sqrt(1 - y * y);
  const angle = i * Math.PI * (3 - Math.sqrt(5));
  return [Math.cos(angle) * ring, y, Math.sin(angle) * ring];
});

/** A ball of icons that turns by itself, spins when thrown, and lights up the chosen skills. */
export default function SkillSphere({ lit }: { lit: string[] | null }) {
  const box = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLSpanElement | null)[]>([]);
  const turn = useRef({ x: -0.3, y: 0, vx: 0, vy: 0.25 });
  const grab = useRef<{ x: number; y: number; at: number } | null>(null);
  const still = useReducedMotion();

  useAnimationFrame((_, delta) => {
    const side = box.current?.clientWidth;
    if (!side) return;
    const dt = Math.min(delta / 1000, 0.05);
    const t = turn.current;
    if (!grab.current) {
      const calm = still ? 0 : 0.25;
      t.vy += (Math.sign(t.vy || 1) * calm - t.vy) * dt * 0.9;
      t.vx += (0 - t.vx) * dt * 1.4;
      t.x += (-0.3 - t.x) * dt * 0.25;
      t.x += t.vx * dt;
      t.y += t.vy * dt;
    }
    const [sx, cx, sy, cy] = [Math.sin(t.x), Math.cos(t.x), Math.sin(t.y), Math.cos(t.y)];
    const radius = side * 0.4;
    places.forEach(([x, y, z], i) => {
      const item = items.current[i];
      if (!item) return;
      const x1 = x * cy + z * sy;
      const z1 = z * cy - x * sy;
      const y1 = y * cx - z1 * sx;
      const depth = (z1 * cx + y * sx + 1) / 2; // 0 at the back, 1 in front
      item.style.transform = `translate(-50%, -50%) translate(${x1 * radius}px, ${y1 * radius}px) scale(${0.5 + depth * 0.75})`;
      item.style.opacity = String(0.22 + depth * 0.78);
      item.style.zIndex = String(Math.round(depth * 100));
    });
  });

  return (
    <div
      ref={box}
      aria-hidden="true"
      className="relative isolate mx-auto aspect-square w-full max-w-[480px] cursor-grab touch-pan-y select-none active:cursor-grabbing"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        grab.current = { x: event.clientX, y: event.clientY, at: event.timeStamp };
      }}
      onPointerMove={(event) => {
        const from = grab.current;
        if (!from) return;
        const dx = (event.clientX - from.x) * 0.006;
        const dy = (event.clientY - from.y) * -0.006;
        const dt = Math.max((event.timeStamp - from.at) / 1000, 0.008);
        const t = turn.current;
        t.y += dx;
        t.x += dy;
        t.vy = Math.max(-9, Math.min(9, t.vy * 0.6 + (dx / dt) * 0.4));
        t.vx = Math.max(-6, Math.min(6, t.vx * 0.6 + (dy / dt) * 0.4));
        grab.current = { x: event.clientX, y: event.clientY, at: event.timeStamp };
      }}
      onPointerUp={() => (grab.current = null)}
      onPointerCancel={() => (grab.current = null)}
    >
      <div className="absolute inset-[14%] rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(110,231,183,0.28),rgba(16,185,129,0.08)_55%,transparent_72%)]" />
      {names.map((name, i) => {
        const Icon = icons[name];
        const on = lit?.includes(name);
        return (
          <span
            key={name}
            ref={(element) => {
              items.current[i] = element;
            }}
            className="absolute left-1/2 top-1/2 will-change-transform"
          >
            <Icon
              className={`h-10 w-10 transition-all duration-300 ${
                on ? "scale-150 text-accent drop-shadow-[0_0_14px_rgba(52,211,153,0.9)]" : lit ? "opacity-30" : ""
              }`}
            />
          </span>
        );
      })}
    </div>
  );
}
