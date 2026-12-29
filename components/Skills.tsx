"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { skillGroups } from "@/data/profile";
import { icons } from "@/lib/icons";
import Reveal from "./Reveal";
import SkillSphere from "./SkillSphere";

export default function Skills() {
  const [chosen, setChosen] = useState<number | null>(null);

  return (
    <section id="skills" className="py-24 md:py-32">
      <div className="wrap">
        <Reveal className="max-w-2xl">
          <h2 className="title">Skills &amp; technologies</h2>
          <p className="mt-4 text-lg text-muted">Throw the ball to spin it, or point at a group to find it.</p>
        </Reveal>
        <div className="mt-10 grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <SkillSphere lit={chosen === null ? null : skillGroups[chosen].skills} />
          </Reveal>
          <ul className="grid gap-3 sm:grid-cols-2" onPointerLeave={() => setChosen(null)}>
            {skillGroups.map((group, i) => (
              <motion.li
                key={group.title}
                initial={{ opacity: 0, x: 60 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "0px 0px -8% 0px" }}
                transition={{ type: "spring", stiffness: 140, damping: 17, delay: (i % 2) * 0.08 }}
                onPointerEnter={() => setChosen(i)}
                className={`relative rounded-3xl border border-line bg-card p-5 ${i === 0 ? "sm:col-span-2" : ""}`}
              >
                {chosen === i && (
                  <motion.span
                    layoutId="skill-ring"
                    aria-hidden="true"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    className="absolute -inset-px rounded-3xl border-2 border-emerald-400 bg-emerald-400/10"
                  />
                )}
                <h3 className="relative font-semibold">{group.title}</h3>
                <ul className="relative mt-3 flex flex-wrap gap-2">
                  {group.skills.map((name) => {
                    const Icon = icons[name];
                    return (
                      <motion.li
                        key={name}
                        whileHover={{ y: -4, scale: 1.08 }}
                        transition={{ type: "spring", stiffness: 420, damping: 12 }}
                        className="tag flex items-center gap-1.5"
                      >
                        {Icon && <Icon aria-hidden="true" className="h-3.5 w-3.5 text-accent" />} {name}
                      </motion.li>
                    );
                  })}
                </ul>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
