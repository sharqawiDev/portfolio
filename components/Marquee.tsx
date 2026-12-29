"use client";

import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity, wrap } from "motion/react";
import { useRef } from "react";
import { icons } from "@/lib/icons";

const names = ["Claude Code", "TypeScript", "Python", "React", "Go", "FastAPI", "Next.js", "PostgreSQL", "n8n", "TailwindCSS", "Ollama", "Temporal", "Vitest", "Docker"];

/** A band of technologies. Scrolling speeds it up, leans it over and can turn it around. */
export default function Marquee() {
  const still = useReducedMotion();
  const { scrollY } = useScroll();
  const speed = useSpring(useVelocity(scrollY), { stiffness: 200, damping: 40 });
  const skewX = useTransform(speed, [-2500, 2500], [14, -14]);
  const offset = useMotionValue(0);
  const x = useTransform(offset, (value) => `${wrap(-50, 0, value)}%`);
  const direction = useRef(-1);

  useAnimationFrame((_, delta) => {
    if (still) return;
    const push = speed.get() / 900;
    if (push < -0.1) direction.current = 1;
    if (push > 0.1) direction.current = -1;
    offset.set(offset.get() + direction.current * (1.6 + Math.abs(push) * 5) * Math.min(delta / 1000, 0.05));
  });

  return (
    <div aria-hidden="true" className="overflow-hidden border-y border-line bg-card py-6">
      <motion.div style={{ x, skewX }} className="flex w-max">
        {[...names, ...names].map((name, i) => {
          const Icon = icons[name];
          return (
            <span key={i} className="flex items-center gap-3 px-7 text-xl font-semibold">
              <Icon className="h-6 w-6 text-accent" /> {name}
            </span>
          );
        })}
      </motion.div>
    </div>
  );
}
