"use client";

import { useMotionValue, useScroll, useSpring, useVelocity } from "motion/react";
import { useEffect, useRef } from "react";
import { AURORA } from "@/lib/shaders";
import { useSkia } from "@/lib/skia";
import { useTheme } from "./ThemeProvider";

const COUNT = 90;
const LINK = 120; // fireflies closer than this get joined, in CSS pixels

/** The living background: an SkSL aurora with fireflies floating over it. */
export default function Aurora() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  const night = useSpring(1, { stiffness: 60, damping: 20 });
  const { scrollY, scrollYProgress } = useScroll();
  const scroll = useSpring(scrollYProgress, { stiffness: 60, damping: 24 });
  const speed = useVelocity(scrollY);
  const x = useMotionValue(-1000);
  const y = useMotionValue(-1000);
  const glideX = useSpring(x, { stiffness: 90, damping: 22 });
  const glideY = useSpring(y, { stiffness: 90, damping: 22 });

  useEffect(() => night.set(theme === "dark" ? 1 : 0), [theme, night]);
  useEffect(() => {
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      x.set(event.clientX);
      y.set(event.clientY);
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [x, y]);

  useSkia(
    canvas,
    (ck) => {
      const effect = ck.RuntimeEffect.Make(AURORA);
      if (!effect) throw new Error("The aurora shader did not compile");
      const sky = new ck.Paint();
      const glow = new ck.Paint();
      glow.setAntiAlias(true);
      glow.setStrokeCap(ck.StrokeCap.Round);
      const thread = new ck.Paint();
      thread.setAntiAlias(true);
      thread.setStrokeWidth(1);
      // x and y as shares of the screen, depth from 0.3 (far) to 1 (near), and a phase
      const flies = Array.from({ length: COUNT }, () => ({
        x: Math.random(),
        y: Math.random(),
        depth: 0.3 + Math.random() * 0.7,
        phase: Math.random() * 6.28,
        px: 0,
        py: 0,
      }));

      return {
        draw({ canvas, width, height, ratio, time, delta }) {
          const dark = night.get();
          const shader = effect.makeShader([
            width * ratio, height * ratio, time, scroll.get(),
            glideX.get() * ratio, glideY.get() * ratio, dark,
          ]);
          sky.setShader(shader);
          canvas.save();
          canvas.scale(1 / ratio, 1 / ratio);
          canvas.drawPaint(sky);
          canvas.restore();
          shader.delete();

          const lift = speed.get() * delta;
          const [r, g, b] = dark > 0.5 ? [110, 231, 183] : [4, 120, 87];
          for (const fly of flies) {
            fly.y -= (fly.depth * (6 * delta + lift * 0.35)) / height;
            fly.x += (Math.sin(time * 0.4 + fly.phase) * fly.depth * 8 * delta) / width;
            fly.y -= Math.floor(fly.y);
            fly.x -= Math.floor(fly.x);
            fly.px = fly.x * width;
            fly.py = fly.y * height;
            const dx = fly.px - glideX.get();
            const dy = fly.py - glideY.get();
            const push = Math.exp(-Math.hypot(dx, dy) / 90) * 34;
            const far = Math.hypot(dx, dy) || 1;
            fly.px += (dx / far) * push;
            fly.py += (dy / far) * push;
          }
          for (let i = 0; i < COUNT; i++) {
            const a = flies[i];
            if (a.depth < 0.6) continue;
            for (let j = i + 1; j < COUNT; j++) {
              const other = flies[j];
              if (other.depth < 0.6) continue;
              const gap = Math.hypot(a.px - other.px, a.py - other.py);
              if (gap > LINK) continue;
              thread.setColor(ck.Color(r, g, b, (1 - gap / LINK) * 0.22));
              canvas.drawLine(a.px, a.py, other.px, other.py, thread);
            }
          }
          for (const fly of flies) {
            const pulse = 0.55 + 0.45 * Math.sin(time * 1.6 + fly.phase);
            glow.setColor(ck.Color(r, g, b, 0.1 * pulse * fly.depth));
            canvas.drawCircle(fly.px, fly.py, fly.depth * 8, glow);
            glow.setColor(ck.Color(r, g, b, (0.25 + 0.6 * pulse) * fly.depth));
            canvas.drawCircle(fly.px, fly.py, fly.depth * 1.7, glow);
          }
        },
        dispose() {
          [sky, glow, thread].forEach((paint) => paint.delete());
          effect.delete();
        },
      };
    },
    { maxRatio: 1.5 }
  );

  return (
    <div aria-hidden="true" className="backdrop fixed inset-0">
      <canvas ref={canvas} className="h-full w-full opacity-0 transition-opacity duration-1000" />
    </div>
  );
}
