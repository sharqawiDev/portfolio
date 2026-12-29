"use client";

import { AnimatePresence, motion, useScroll } from "motion/react";
import { useEffect, useState } from "react";
import { FiMenu, FiX } from "react-icons/fi";
import ThemeToggle from "./ThemeToggle";

const sections = [
  { label: "About", id: "about" },
  { label: "Experience", id: "experience" },
  { label: "Skills", id: "skills" },
  { label: "Projects", id: "projects" },
  { label: "Contact", id: "contact" },
];
const spring = { type: "spring", stiffness: 380, damping: 30 } as const;

export default function Navbar() {
  const { scrollYProgress } = useScroll();
  const [active, setActive] = useState("about");
  const [hovered, setHovered] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // A section is active while it crosses a line a third of the way down the screen.
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: "-33% 0px -66% 0px" }
    );
    // Achievements has no link of its own, but it should still switch the last one off.
    for (const id of [...sections.map((section) => section.id), "achievements"]) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, []);

  const lit = hovered ?? active;

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4">
      <motion.div
        initial={{ y: -90 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 120, damping: 16, delay: 0.2 }}
        className="mx-auto max-w-3xl overflow-hidden rounded-[28px] border border-line bg-card shadow-xl shadow-black/10 backdrop-blur-xl"
      >
        <div className="flex h-14 items-center justify-between pl-5 pr-2">
          <a href="#about" className="py-2 font-mono text-[15px] font-semibold" onClick={() => setOpen(false)}>
            AE<span className="text-accent">.</span>
          </a>
          <nav aria-label="Main" className="hidden md:flex" onPointerLeave={() => setHovered(null)}>
            {sections.map(({ label, id }) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={active === id ? "true" : undefined}
                onPointerEnter={() => setHovered(id)}
                className={`relative rounded-full px-4 py-2 text-[15px] font-medium transition-colors ${
                  lit === id ? "text-text" : "text-muted"
                }`}
              >
                {lit === id && (
                  <motion.span layoutId="nav-pill" transition={spring} className="absolute inset-0 rounded-full bg-emerald-500/20" />
                )}
                <span className="relative">{label}</span>
              </a>
            ))}
          </nav>
          <div className="flex">
            <ThemeToggle />
            <button
              className="grid h-11 w-11 place-items-center rounded-full md:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(!open)}
            >
              {open ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.nav
              id="mobile-menu"
              aria-label="Main"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ type: "spring", duration: 0.45, bounce: 0.15 }}
              className="md:hidden"
            >
              {sections.map(({ label, id }, i) => (
                <motion.a
                  key={id}
                  href={`#${id}`}
                  onClick={() => setOpen(false)}
                  initial={{ x: -24, opacity: 0 }}
                  animate={{ x: 0, opacity: 1, transition: { delay: 0.05 * i } }}
                  className="block px-6 py-3 text-lg font-semibold last:pb-5"
                >
                  {label}
                </motion.a>
              ))}
            </motion.nav>
          )}
        </AnimatePresence>
        <motion.div aria-hidden="true" className="h-[2px] origin-left bg-gradient-to-r from-emerald-500 to-teal-300" style={{ scaleX: scrollYProgress }} />
      </motion.div>
    </header>
  );
}
