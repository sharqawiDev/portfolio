"use client";

import { motion, useSpring } from "motion/react";
import { ReactNode } from "react";

/** Pulls its content toward the pointer, then lets it spring back. */
export default function Magnetic({ children }: { children: ReactNode }) {
  const x = useSpring(0, { stiffness: 220, damping: 12 });
  const y = useSpring(0, { stiffness: 220, damping: 12 });
  return (
    <motion.div
      className="inline-block"
      style={{ x, y }}
      whileTap={{ scale: 0.94 }}
      onPointerMove={(event) => {
        if (event.pointerType === "touch") return;
        const box = event.currentTarget.getBoundingClientRect();
        x.set((event.clientX - box.left - box.width / 2) * 0.35);
        y.set((event.clientY - box.top - box.height / 2) * 0.35);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}
