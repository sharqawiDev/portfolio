"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import { useRef } from "react";
import { jobs } from "@/data/profile";
import Reveal from "./Reveal";
import TiltCard from "./TiltCard";

function Job({ job }: { job: (typeof jobs)[number] }) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "start 0.45"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 22 });
  // Each card swings up from lying flat as it scrolls into view.
  const rotateX = useTransform(p, [0, 1], [38, 0]);
  const scale = useTransform(p, [0, 1], [0.88, 1]);
  const dot = useTransform(p, [0.5, 1], [0.4, 1]);

  return (
    <li ref={ref} className="relative pb-10 pl-9 last:pb-0 sm:pl-14">
      <motion.span
        aria-hidden="true"
        style={{ scale: dot }}
        className="absolute left-0 top-8 h-[18px] w-[18px] rounded-full border-4 border-emerald-400 bg-page shadow-[0_0_24px_4px_rgba(16,185,129,0.6)]"
      />
      <motion.div style={{ rotateX, scale, transformPerspective: 1100, transformOrigin: "50% 100%" }}>
        <TiltCard tilt={4} className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white p-2">
                <Image src={job.logo} alt="" width={44} height={44} className="h-10 w-10 object-contain" />
              </span>
              <div>
                <h3 className="text-xl font-semibold">{job.role}</h3>
                <p className="font-medium text-accent">{job.company}</p>
              </div>
            </div>
            <p className="font-mono text-sm text-muted">{job.period}</p>
          </div>
          <ul className="mt-6 space-y-3 leading-relaxed text-muted">
            {job.points.map((point) => (
              <li key={point} className="flex gap-3">
                <span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                {point}
              </li>
            ))}
          </ul>
          <ul className="mt-6 flex flex-wrap gap-2">
            {job.tags.map((tag) => (
              <motion.li key={tag} whileHover={{ y: -4, scale: 1.06 }} transition={{ type: "spring", stiffness: 400, damping: 12 }} className="tag">
                {tag}
              </motion.li>
            ))}
          </ul>
        </TiltCard>
      </motion.div>
    </li>
  );
}

export default function Experience() {
  const list = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 0.6", "end 0.6"] });
  const drawn = useSpring(scrollYProgress, { stiffness: 140, damping: 28 });
  const head = useTransform(drawn, (value) => `${value * 100}%`);

  return (
    <section id="experience" className="py-24 md:py-32">
      <div className="mx-auto w-full max-w-4xl px-5 sm:px-8">
        <Reveal>
          <h2 className="title">Experience</h2>
        </Reveal>
        <ol ref={list} className="relative mt-14">
          <span aria-hidden="true" className="absolute bottom-0 left-2 top-8 w-0.5 rounded bg-line" />
          <motion.span
            aria-hidden="true"
            style={{ scaleY: drawn }}
            className="absolute bottom-0 left-2 top-8 w-0.5 origin-top rounded bg-gradient-to-b from-emerald-500 to-teal-300"
          />
          <span aria-hidden="true" className="absolute bottom-0 left-[9px] top-8">
            <motion.span
              style={{ top: head }}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-200 p-1 shadow-[0_0_26px_10px_rgba(45,212,191,0.65)]"
            />
          </span>
          {jobs.map((job) => (
            <Job key={job.company} job={job} />
          ))}
        </ol>
      </div>
    </section>
  );
}
