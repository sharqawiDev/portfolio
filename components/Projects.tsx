"use client";

import { motion, MotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FiGithub } from "react-icons/fi";
import { Project, projects } from "@/data/profile";
import TiltCard from "./TiltCard";

function Card({ project, slide }: { project: Project; slide: MotionValue<number> }) {
  // The picture drifts inside its frame as the row moves past.
  const x = useTransform(slide, [0, 1], ["6%", "-6%"]);
  return (
    <TiltCard tilt={9} className="flex h-full flex-col">
      <div className="relative h-56 shrink-0 overflow-hidden bg-gradient-to-br from-emerald-900 to-teal-700 sm:h-64 [@media(max-height:760px)]:sm:h-48">
        <motion.div style={{ x }} className="absolute -inset-x-[7%] inset-y-0 transition-[scale] duration-500 group-hover/card:scale-105">
          <Image
            src={project.image}
            alt=""
            fill
            sizes="460px"
            draggable={false}
            className={project.fit === "whole" ? "object-contain p-4" : "object-cover object-top"}
          />
        </motion.div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-2xl font-bold">{project.title}</h3>
        <p className="mt-2 leading-relaxed text-muted">{project.description}</p>
        <div className="mt-auto flex items-end justify-between gap-4 pt-5">
          <ul className="flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <li key={tag} className="tag">
                {tag}
              </li>
            ))}
          </ul>
          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.title} source code on GitHub`}
              className="relative z-20 grid h-12 w-12 shrink-0 place-items-center rounded-full bg-emerald-400 text-emerald-950 transition-transform hover:rotate-12 hover:scale-110"
            >
              <FiGithub className="h-5 w-5" />
            </a>
          )}
        </div>
      </div>
    </TiltCard>
  );
}

/** On wide screens the page's vertical scroll carries the row sideways. On phones it is a swipeable row. */
export default function Projects() {
  const section = useRef<HTMLElement>(null);
  const row = useRef<HTMLUListElement>(null);
  const [distance, setDistance] = useState(0);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const slide = useSpring(scrollYProgress, { stiffness: 160, damping: 30 });
  const x = useTransform(slide, (value) => -value * distance);

  useEffect(() => {
    const measure = () => {
      const wide = matchMedia("(min-width: 768px) and (min-height: 620px)").matches && !still;
      setDistance(wide && row.current ? Math.max(0, row.current.scrollWidth - document.documentElement.clientWidth) : 0);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [still]);

  const pinned = distance > 0;
  // Tabbing to a link in a card that is off screen scrolls the page until the card shows.
  const bringIn = (index: number) => {
    if (!pinned || !section.current) return;
    const top = section.current.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (index / (projects.length - 1)) * distance });
  };

  return (
    <section ref={section} id="projects" style={pinned ? { height: `calc(100svh + ${distance}px)` } : undefined}>
      <div className={pinned ? "sticky top-0 flex h-svh flex-col justify-center overflow-hidden pt-20" : "py-24"}>
        <div className="wrap">
          <h2 className="title">Projects</h2>
          <p className="mt-3 max-w-xl text-lg text-muted">
            Professional and personal projects spanning web development, mobile apps, and IoT solutions.
          </p>
        </div>
        <motion.ul
          ref={row}
          style={pinned ? { x } : undefined}
          className={`mt-8 flex gap-6 px-5 py-4 sm:px-8 xl:px-[max(2rem,calc((100vw-72rem)/2+2rem))] ${
            pinned ? "w-max" : "no-bar snap-x snap-mandatory scroll-px-5 overflow-x-auto"
          }`}
        >
          {projects.map((project, i) => (
            <li key={project.title} onFocus={() => bringIn(i)} className="w-[min(84vw,440px)] shrink-0 snap-start">
              <Card project={project} slide={slide} />
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
