"use client";

import type { Canvas, CanvasKit, GrDirectContext, Surface } from "canvaskit-wasm";
import { RefObject, useEffect, useRef } from "react";

let loading: Promise<CanvasKit> | undefined;

/** Loads Skia once (about 3 MB) and shares it between every canvas on the page. */
function loadSkia(): Promise<CanvasKit> {
  loading ??= import("canvaskit-wasm").then((module) =>
    module.default({
      locateFile: (file) => `/canvaskit/${process.env.NEXT_PUBLIC_CANVASKIT_VERSION}/${file}`,
    })
  );
  return loading;
}

/** Visitors who ask for less motion or less data get the plain page. */
export function skiaAllowed(): boolean {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return (
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !connection?.saveData &&
    typeof WebGL2RenderingContext !== "undefined"
  );
}

export interface Frame {
  canvas: Canvas;
  /** Size in CSS pixels. The canvas is already scaled to match. */
  width: number;
  height: number;
  /** Device pixels per CSS pixel. Shaders receive device pixels. */
  ratio: number;
  /** Seconds since the scene started, and since the last frame. */
  time: number;
  delta: number;
}

export interface Scene {
  draw(frame: Frame): void;
  dispose(): void;
}

/**
 * Runs a Skia scene on a canvas while it is on screen. The canvas fades in with the first frame.
 * If frames take too long, the drawing resolution drops until they don't.
 */
export function useSkia(
  ref: RefObject<HTMLCanvasElement>,
  build: (ck: CanvasKit) => Scene | Promise<Scene>,
  { maxRatio = 2, onReady }: { maxRatio?: number; onReady?: (ready: boolean) => void } = {}
) {
  const latest = useRef({ build, onReady });
  latest.current = { build, onReady };

  useEffect(() => {
    const element = ref.current;
    if (!element || !skiaAllowed()) return;
    let stopped = false;
    let cleanup = () => {};

    const start = async () => {
      const ck = await loadSkia();
      if (stopped) return;
      const scene = await latest.current.build(ck);
      const handle = stopped ? 0 : ck.GetWebGLContext(element);
      const gpu: GrDirectContext | null = handle ? ck.MakeWebGLContext(handle) : null;
      if (!gpu) {
        scene.dispose();
        return;
      }
      let surface: Surface | null = null;
      let request = 0;
      let visible = false;
      let shown = false;
      let quality = 1;
      let slow = 0;
      let time = 0;
      let last = 0;

      const tick = (now: number) => {
        request = 0;
        const gap = last ? now - last : 16;
        last = now;
        const delta = Math.min(gap / 1000, 1 / 24);
        time += delta;

        // Ignore long gaps from hidden tabs, count steadily slow frames.
        if (gap < 250) slow = Math.max(0, slow + (gap > 26 ? 1 : -1));
        if (slow > 30 && quality > 0.4) {
          quality *= 0.75;
          slow = 0;
        }

        const ratio = Math.min(devicePixelRatio || 1, maxRatio) * quality;
        const width = element.clientWidth;
        const height = element.clientHeight;
        const w = Math.round(width * ratio);
        const h = Math.round(height * ratio);
        if (w && h) {
          if (!surface || element.width !== w || element.height !== h) {
            surface?.delete();
            element.width = w;
            element.height = h;
            surface = ck.MakeOnScreenGLSurface(gpu, w, h, ck.ColorSpace.SRGB);
          }
          if (surface) {
            const canvas = surface.getCanvas();
            canvas.clear(ck.TRANSPARENT);
            canvas.save();
            canvas.scale(ratio, ratio);
            scene.draw({ canvas, width, height, ratio, time, delta });
            canvas.restore();
            surface.flush();
            if (!shown) {
              shown = true;
              element.style.opacity = "1";
              latest.current.onReady?.(true);
            }
          }
        }
        if (visible) request = requestAnimationFrame(tick);
      };

      const watch = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !request) {
          last = 0;
          request = requestAnimationFrame(tick);
        }
      });
      watch.observe(element);

      const lost = () => {
        visible = false;
        cancelAnimationFrame(request);
        element.style.opacity = "0";
        latest.current.onReady?.(false);
      };
      element.addEventListener("webglcontextlost", lost);

      cleanup = () => {
        visible = false;
        cancelAnimationFrame(request);
        watch.disconnect();
        element.removeEventListener("webglcontextlost", lost);
        scene.dispose();
        surface?.delete();
        gpu.delete();
      };
    };

    start().catch((error) => console.warn("Skia did not start, keeping the plain version.", error));
    return () => {
      stopped = true;
      cleanup();
    };
  }, [ref, maxRatio]);
}
