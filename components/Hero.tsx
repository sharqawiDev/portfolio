"use client";

import { motion, MotionStyle, MotionValue, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { useRef } from "react";
import { FiArrowDown, FiGithub, FiLinkedin, FiMail, FiMapPin } from "react-icons/fi";
import { intro, links } from "@/data/profile";
import LiquidPortrait from "./LiquidPortrait";
import Magnetic from "./Magnetic";

const social = [
  { href: links.github, icon: FiGithub, label: "GitHub" },
  { href: links.linkedin, icon: FiLinkedin, label: "LinkedIn" },
  { href: `mailto:${links.email}`, icon: FiMail, label: "Email" },
];

/** One letter of the name. It springs in, then hops away from the pointer. */
function Letter({ char, index, x, y, className }: { char: string; index: number; x: MotionValue<number>; y: MotionValue<number>; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const near = useTransform<number, number>([x, y], ([px, py]) => {
    const letter = ref.current;
    if (!letter || px < 0) return 0;
    const dx = px - (letter.offsetLeft + letter.offsetWidth / 2);
    const dy = py - (letter.offsetTop + letter.offsetHeight / 2);
    return Math.exp(-(dx * dx + dy * dy) / 5200);
  });
  const lift = useSpring(near, { stiffness: 320, damping: 11 });
  const hop = useTransform(lift, [0, 1], [0, -20]);
  const grow = useTransform(lift, [0, 1], [1, 1.16]);

  return (
    <span ref={ref} className="inline-block">
      <motion.span
        className="inline-block"
        initial={{ y: "0.9em", opacity: 0, rotate: 14 }}
        animate={{ y: 0, opacity: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 190, damping: 13, delay: 0.15 + index * 0.035 }}
      >
        <motion.span className={`inline-block ${className ?? ""}`} style={{ y: hop, scale: grow, "--slice": (index - 11) / 9 } as MotionStyle}>
          {char}
        </motion.span>
      </motion.span>
    </span>
  );
}

const rise = (order: number) => ({
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { type: "spring", stiffness: 120, damping: 16, delay: 0.55 + order * 0.09 } as const,
});

export default function Hero() {
  const section = useRef<HTMLElement>(null);
  const x = useMotionValue(-1);
  const y = useMotionValue(-1);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const shrink = useTransform(scrollYProgress, [0, 1], [1, 0.75]);

  return (
    <section ref={section} id="about" className="wrap flex min-h-svh items-center pb-16 pt-28">
      <div className="grid w-full items-center gap-8 lg:grid-cols-[minmax(0,11fr)_minmax(0,10fr)]">
        <motion.div style={{ y: drift }} className="order-2 lg:order-1">
          <h1
            aria-label="Abdulrahman Elsharqawi"
            className="relative cursor-default text-[clamp(2.7rem,6.2vw,5rem)] font-extrabold leading-[1.02] tracking-tight"
            onPointerMove={(event) => {
              const box = event.currentTarget.getBoundingClientRect();
              x.set(event.clientX - box.left);
              y.set(event.clientY - box.top);
            }}
            onPointerLeave={() => {
              x.set(-1);
              y.set(-1);
            }}
          >
            {["Abdulrahman", "Elsharqawi"].map((word, line) => (
              <span key={word} aria-hidden="true" className="block whitespace-nowrap">
                {Array.from(word).map((char, i) => (
                  <Letter key={i} char={char} index={line * 11 + i} x={x} y={y} className={line ? "name-shine pb-[0.15em] -mb-[0.15em]" : undefined} />
                ))}
              </span>
            ))}
          </h1>
          <motion.p {...rise(0)} className="mt-5 text-xl font-medium text-muted sm:text-2xl">
            {intro.role}
          </motion.p>
          <motion.p {...rise(1)} className="mt-3 flex items-center gap-2 font-mono text-sm text-muted">
            <FiMapPin aria-hidden="true" className="text-accent" /> {intro.place}
          </motion.p>
          <motion.p {...rise(2)} className="mt-7 max-w-xl text-lg leading-relaxed text-muted">
            I build products end to end: <strong className="font-semibold text-text">React and TypeScript</strong> on
            the front, <strong className="font-semibold text-text">Python and Go</strong> behind it, and{" "}
            <strong className="font-semibold text-text">AI</strong> in how I plan, code, review and test every day. 6+
            years in, now working on fintech and AI compliance platforms at Mozn.
          </motion.p>
          <motion.div {...rise(3)} className="mt-9 flex flex-wrap gap-3">
            <Magnetic>
              <a href="#experience" className="btn btn-main">
                View my work <FiArrowDown aria-hidden="true" />
              </a>
            </Magnetic>
            <Magnetic>
              <a href={links.resume} target="_blank" rel="noopener noreferrer" className="btn btn-soft">
                Resume
              </a>
            </Magnetic>
          </motion.div>
          <motion.div {...rise(4)} className="-ml-3 mt-6 flex gap-1">
            {social.map(({ href, icon: Icon, label }) => (
              <Magnetic key={label}>
                <a
                  href={href}
                  aria-label={label}
                  {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                  className="grid h-12 w-12 place-items-center rounded-full text-muted transition-colors hover:bg-emerald-500/15 hover:text-accent"
                >
                  <Icon className="h-5 w-5" />
                </a>
              </Magnetic>
            ))}
          </motion.div>
        </motion.div>
        <motion.div
          style={{ scale: shrink }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="order-1 -my-2 lg:order-2"
        >
          <LiquidPortrait />
        </motion.div>
      </div>
    </section>
  );
}
