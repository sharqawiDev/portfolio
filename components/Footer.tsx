"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { FiCheck, FiCopy } from "react-icons/fi";
import { links } from "@/data/profile";
import DotText from "./DotText";
import Magnetic from "./Magnetic";

export default function Footer() {
  const heading = useRef<HTMLHeadingElement>(null);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${links.email}`;
    }
  };

  return (
    <footer id="contact" className="relative overflow-hidden pb-10 pt-16 text-center">
      <div className="relative py-20 sm:py-28">
        <h2 ref={heading} className="mx-auto w-max text-[clamp(3.2rem,17vw,12rem)] font-extrabold leading-none tracking-normal text-accent">
          Let&rsquo;s talk
        </h2>
        <DotText target={heading} text="Let’s talk" />
      </div>
      <div className="relative flex flex-wrap justify-center gap-3 px-5">
        <Magnetic>
          <a href={`mailto:${links.email}`} className="btn btn-main">
            {links.email}
          </a>
        </Magnetic>
        <Magnetic>
          <button onClick={copy} className="btn btn-soft w-40">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={String(copied)}
                aria-live="polite"
                className="flex items-center gap-2"
                initial={{ y: 14, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -14, opacity: 0 }}
                transition={{ duration: 0.13 }}
              >
                {copied ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
                {copied ? "Copied" : "Copy email"}
              </motion.span>
            </AnimatePresence>
          </button>
        </Magnetic>
      </div>
      <div className="wrap relative mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8 text-sm text-muted">
        <p>Built with Next.js, Motion and Skia</p>
        <p className="flex gap-6">
          <a href={links.github} target="_blank" rel="noopener noreferrer" className="py-2 hover:text-accent">GitHub</a>
          <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className="py-2 hover:text-accent">LinkedIn</a>
          <a href={links.resume} target="_blank" rel="noopener noreferrer" className="py-2 hover:text-accent">Resume</a>
        </p>
      </div>
    </footer>
  );
}
