"use client";

import { motion } from "motion/react";
import { ReactNode } from "react";

/** Springs its content into place the first time it is seen. */
export default function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 60, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ type: "spring", stiffness: 110, damping: 16, delay }}
    >
      {children}
    </motion.div>
  );
}
