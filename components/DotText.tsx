"use client";

import { RefObject, useEffect, useRef } from "react";
import { useSkia } from "@/lib/skia";

const REACH = 130;

/**
 * Draws a line of text as thousands of dots on a rolling wave, on top of the real element.
 * Every dot is a spring, so the pointer can scatter them.
 */
export default function DotText({ target, text }: { target: RefObject<HTMLElement>; text: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<[number, number] | null>(null);

  useEffect(() => {
    const move = (event: PointerEvent) => {
      const box = canvasRef.current?.getBoundingClientRect();
      if (box) pointer.current = [event.clientX - box.left, event.clientY - box.top];
    };
    const leave = () => (pointer.current = null);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", (event) => event.pointerType === "touch" && leave());
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  useSkia(
    canvasRef,
    async (ck) => {
      await document.fonts.ready;
      const colors = [
        [16, 185, 129],
        [45, 212, 191],
        [163, 230, 53],
      ];
      const paints = colors.map(([r, g, b]) => {
        const paint = new ck.Paint();
        paint.setAntiAlias(true);
        paint.setStrokeCap(ck.StrokeCap.Round);
        paint.setColor(ck.Color(r, g, b, 1));
        return paint;
      });
      let measured = "";
      let count = 0;
      let step = 5;
      let home = new Float32Array(0); // x, y per dot
      let dots = new Float32Array(0); // x, y, vx, vy per dot
      let batches: Float32Array[] = [];

      // Finds the dots by drawing the text on a hidden canvas and sampling its pixels on a grid.
      const layOut = (width: number, height: number) => {
        const element = target.current;
        const canvas = canvasRef.current;
        if (!element || !canvas) return;
        const style = getComputedStyle(element);
        const size = parseFloat(style.fontSize);
        const sheet = document.createElement("canvas");
        sheet.width = Math.ceil(width);
        sheet.height = Math.ceil(height);
        const pen = sheet.getContext("2d", { willReadFrequently: true })!;
        pen.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
        pen.textBaseline = "middle";
        const box = element.getBoundingClientRect();
        const origin = canvas.getBoundingClientRect();
        pen.fillText(text, box.left - origin.left, box.top - origin.top + box.height / 2);
        const pixels = pen.getImageData(0, 0, sheet.width, sheet.height).data;
        step = Math.max(2, size / 30);
        const found: number[] = [];
        for (let y = step / 2; y < sheet.height; y += step) {
          for (let x = step / 2; x < sheet.width; x += step) {
            if (pixels[((y | 0) * sheet.width + (x | 0)) * 4 + 3] > 120) found.push(x, y);
          }
        }
        count = found.length / 2;
        home = Float32Array.from(found);
        dots = new Float32Array(count * 4);
        for (let i = 0; i < count; i++) {
          // Start scattered, so the text gathers itself when it is first seen.
          dots[i * 4] = Math.random() * width;
          dots[i * 4 + 1] = height * (0.2 + Math.random() * 1.2);
        }
        batches = paints.map(() => new Float32Array(count * 2));
      };

      return {
        draw({ canvas, width, height, time, delta }) {
          const now = `${width}x${height}`;
          if (now !== measured) {
            measured = now;
            layOut(width, height);
          }
          const used = [0, 0, 0];
          const drag = Math.exp(-6 * delta);
          for (let i = 0; i < count; i++) {
            const d = i * 4;
            const hx = home[i * 2];
            const wave = Math.sin(hx * 0.011 - time * 2.2);
            const hy = home[i * 2 + 1] + wave * step * 2.2;
            let ax = (hx - dots[d]) * 60;
            let ay = (hy - dots[d + 1]) * 60;
            const at = pointer.current;
            if (at) {
              const dx = dots[d] - at[0];
              const dy = dots[d + 1] - at[1];
              const gap = Math.hypot(dx, dy);
              if (gap > 0 && gap < REACH) {
                const push = (1 - gap / REACH) ** 2 * 9000;
                ax += (dx / gap) * push;
                ay += (dy / gap) * push;
              }
            }
            dots[d + 2] = (dots[d + 2] + ax * delta) * drag;
            dots[d + 3] = (dots[d + 3] + ay * delta) * drag;
            dots[d] += dots[d + 2] * delta;
            dots[d + 1] += dots[d + 3] * delta;
            const fast = Math.hypot(dots[d + 2], dots[d + 3]) > 130;
            const batch = fast ? 2 : wave > 0.35 ? 1 : 0;
            batches[batch][used[batch]++] = dots[d];
            batches[batch][used[batch]++] = dots[d + 1];
          }
          paints.forEach((paint, i) => {
            if (!used[i]) return;
            paint.setStrokeWidth(step * (i ? 0.95 : 0.8));
            canvas.drawPoints(ck.PointMode.Points, batches[i].subarray(0, used[i]), paint);
          });
        },
        dispose() {
          paints.forEach((paint) => paint.delete());
        },
      };
    },
    {
      onReady: (ready) => {
        if (target.current) target.current.style.opacity = ready ? "0" : "";
      },
    }
  );

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-0 transition-opacity duration-300"
    />
  );
}
