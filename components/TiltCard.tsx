"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";
import { ReactNode } from "react";

/** A rounded card that leans toward the pointer, with a light that follows it across the surface. */
export default function TiltCard({ children, className = "", tilt = 6 }: { children: ReactNode; className?: string; tilt?: number }) {
  const rotateX = useSpring(0, { stiffness: 180, damping: 18 });
  const rotateY = useSpring(0, { stiffness: 180, damping: 18 });
  const lightX = useMotionValue(0);
  const lightY = useMotionValue(0);
  const light = useMotionTemplate`radial-gradient(420px circle at ${lightX}px ${lightY}px, rgba(52, 211, 153, 0.20), transparent 70%)`;

  return (
    <motion.div
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      onPointerMove={(event) => {
        if (event.pointerType === "touch") return;
        const box = event.currentTarget.getBoundingClientRect();
        const x = event.clientX - box.left;
        const y = event.clientY - box.top;
        lightX.set(x);
        lightY.set(y);
        rotateY.set((x / box.width - 0.5) * tilt);
        rotateX.set((0.5 - y / box.height) * tilt);
      }}
      onPointerLeave={() => {
        rotateX.set(0);
        rotateY.set(0);
      }}
      className={`group/card relative overflow-hidden rounded-3xl border border-line bg-card ${className}`}
    >
      <motion.div
        aria-hidden="true"
        style={{ background: light }}
        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
      />
      {children}
    </motion.div>
  );
}
