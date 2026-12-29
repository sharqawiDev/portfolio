"use client";

import { motion, useMotionValue, useTransform } from "motion/react";
import Image from "next/image";
import { useState } from "react";
import { achievements } from "@/data/profile";
import Reveal from "./Reveal";

const spring = { type: "spring", stiffness: 260, damping: 24 } as const;

function DeckCard({ index, place, onThrow }: { index: number; place: number; onThrow: () => void }) {
  const item = achievements[index];
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-260, 260], [-16, 16]);
  const top = place === 0;
  return (
    <motion.div
      className="absolute inset-0"
      animate={{ y: place * 20, scale: 1 - place * 0.055, rotate: place ? (index % 2 ? 1 : -1) * place * 2.2 : 0, opacity: place > 3 ? 0 : 1 }}
      transition={spring}
      style={{ zIndex: 10 - place }}
    >
      <motion.div
        drag={top ? "x" : false}
        dragSnapToOrigin
        dragElastic={0.9}
        style={{ x, rotate }}
        whileDrag={{ scale: 1.04 }}
        onDragEnd={(_, info) => {
          if (Math.abs(info.offset.x) > 110 || Math.abs(info.velocity.x) > 500) onThrow();
        }}
        className={`relative h-full w-full touch-pan-y overflow-hidden rounded-3xl border border-line bg-white shadow-2xl shadow-black/30 ${
          top ? "cursor-grab active:cursor-grabbing" : ""
        }`}
      >
        <Image
          src={item.image}
          alt=""
          fill
          sizes="520px"
          draggable={false}
          className={item.image.includes("bootcamp") ? "object-cover" : "object-contain p-4"}
        />
      </motion.div>
    </motion.div>
  );
}

export default function Achievements() {
  const [front, setFront] = useState(0);
  const total = achievements.length;

  return (
    <section id="achievements" className="overflow-hidden py-24 md:py-32">
      <div className="wrap grid items-center gap-14 lg:grid-cols-2">
        <div>
          <Reveal>
            <h2 className="title">Achievements</h2>
            <p className="mt-4 text-lg text-muted">Certifications and milestones. Throw the top card, or pick one.</p>
          </Reveal>
          <ul className="mt-8">
            {achievements.map((item, i) => (
              <li key={item.title}>
                <button
                  onClick={() => setFront(i)}
                  aria-pressed={front === i}
                  className={`relative block w-full rounded-2xl px-5 py-3.5 text-left ${front === i ? "" : "text-muted hover:text-text"}`}
                >
                  {front === i && (
                    <motion.span layoutId="achievement" transition={spring} className="absolute inset-0 rounded-2xl border border-emerald-400/60 bg-card" />
                  )}
                  <span className="relative flex items-baseline justify-between gap-4">
                    <span className="font-semibold">{item.title}</span>
                    <span className="font-mono text-sm text-accent">{item.date}</span>
                  </span>
                  <span className="relative mt-1 block text-[15px] leading-relaxed text-muted">{item.description}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <Reveal className="relative mx-auto mb-16 aspect-[4/3] w-full max-w-[520px]">
          {achievements.map((item, i) => (
            <DeckCard key={item.title} index={i} place={(i - front + total) % total} onThrow={() => setFront((front + 1) % total)} />
          ))}
        </Reveal>
      </div>
    </section>
  );
}
