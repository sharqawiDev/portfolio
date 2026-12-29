"use client";

import { motion, MotionValue, useAnimationFrame, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import { icons } from "@/lib/icons";
import { LIQUID } from "@/lib/shaders";
import { useSkia } from "@/lib/skia";

const DROPS = ["React", "Python", "Claude Code", "TypeScript", "Go", "PostgreSQL"];
const BODY = 0.295; // radius of the big drop, as a share of the box
const DROP = 0.07;
const BLEED = 0.24; // extra canvas around the box, so the glow never hits an edge

interface Drop {
  name: string;
  x: MotionValue<number>; // where Motion has dragged it to, from its place in orbit
  y: MotionValue<number>;
  element: HTMLDivElement | null;
}

function DropHandle({ drop, liquid }: { drop: Drop; liquid: boolean }) {
  const Icon = icons[drop.name];
  return (
    <div
      ref={(element) => {
        drop.element = element;
      }}
      className="absolute left-0 top-0 h-[15%] w-[15%]"
    >
      <motion.div
        drag
        dragSnapToOrigin
        dragConstraints={{ left: -70, right: 70, top: -70, bottom: 70 }}
        dragElastic={0.3}
        dragTransition={{ bounceStiffness: 130, bounceDamping: 9 }}
        whileHover={{ scale: 1.2 }}
        whileTap={{ scale: 0.9 }}
        style={{ x: drop.x, y: drop.y }}
        title={drop.name}
        className={`grid h-full w-full cursor-grab touch-none place-items-center rounded-full text-white active:cursor-grabbing ${
          liquid ? "" : "bg-emerald-700"
        }`}
      >
        <Icon className="h-[42%] w-[42%] drop-shadow" aria-hidden="true" />
      </motion.div>
    </div>
  );
}

/**
 * A portrait in liquid glass. The icons are ordinary elements that Motion lets you drag, and the
 * shader reads their positions, so the glass stretches, splits and merges around them.
 */
export default function LiquidPortrait() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [liquid, setLiquid] = useState(false);
  const still = useReducedMotion();
  const leanX = useSpring(0, { stiffness: 60, damping: 14 });
  const leanY = useSpring(0, { stiffness: 60, damping: 14 });
  const blobs = useRef(new Float32Array((DROPS.length + 1) * 3));

  const xs = [useMotionValue(0), useMotionValue(0), useMotionValue(0), useMotionValue(0), useMotionValue(0), useMotionValue(0)];
  const ys = [useMotionValue(0), useMotionValue(0), useMotionValue(0), useMotionValue(0), useMotionValue(0), useMotionValue(0)];
  // Motion values keep their identity, so the list only needs building once.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const drops = useMemo<Drop[]>(() => DROPS.map((name, i) => ({ name, x: xs[i], y: ys[i], element: null })), []);

  useAnimationFrame((now) => {
    const side = box.current?.clientWidth;
    if (!side) return;
    const t = still ? 0 : now / 1000;
    const middle = side / 2;
    const out = blobs.current;
    out[0] = middle + leanX.get() + Math.sin(t * 0.7) * side * 0.008;
    out[1] = middle + leanY.get() + Math.cos(t * 0.9) * side * 0.012;
    out[2] = side * BODY;
    drops.forEach((drop, i) => {
      const angle = (i / DROPS.length) * Math.PI * 2 + t * 0.22;
      // Each drop breathes in and out, so it merges with the glass and pulls free again.
      const reach = side * (0.4 + (still ? 0.02 : 0.055) * Math.sin(t * 0.9 + i * 2.1));
      const x = middle + leanX.get() * 0.4 + Math.cos(angle) * reach;
      const y = middle + leanY.get() * 0.4 + Math.sin(angle) * reach;
      if (drop.element) {
        const half = drop.element.offsetWidth / 2;
        drop.element.style.transform = `translate(${x - half}px, ${y - half}px)`;
      }
      out[i * 3 + 3] = x + drop.x.get();
      out[i * 3 + 4] = y + drop.y.get();
      out[i * 3 + 5] = side * DROP;
    });
  });

  useSkia(
    canvas,
    async (ck) => {
      const picture = box.current!.querySelector("img")!;
      await picture.decode();
      const bitmap = await createImageBitmap(picture);
      const flat = ck.MakeImageFromCanvasImageSource(bitmap);
      const image = flat.makeCopyWithDefaultMipmaps();
      flat.delete();
      const photo = image.makeShaderOptions(ck.TileMode.Clamp, ck.TileMode.Clamp, ck.FilterMode.Linear, ck.MipmapMode.Linear);
      const effect = ck.RuntimeEffect.Make(LIQUID);
      if (!effect) throw new Error("The liquid shader did not compile");
      const paint = new ck.Paint();
      return {
        draw({ canvas, width, ratio, time }) {
          const side = width / (1 + BLEED * 2);
          const zoom = (image.width() * 0.8) / (side * ratio * BODY * 2);
          const uniforms = [
            image.width() * 0.5, image.height() * 0.255, zoom, time,
            document.documentElement.classList.contains("dark") ? 1 : 0,
            ...Array.from(blobs.current, (value, i) => (i % 3 === 2 ? value : value + side * BLEED) * ratio),
          ];
          const shader = effect.makeShaderWithChildren(uniforms, [photo]);
          paint.setShader(shader);
          canvas.save();
          canvas.scale(1 / ratio, 1 / ratio);
          canvas.drawPaint(paint);
          canvas.restore();
          shader.delete();
        },
        dispose() {
          paint.delete();
          photo.delete();
          image.delete();
          effect.delete();
          bitmap.close();
        },
      };
    },
    { onReady: setLiquid }
  );

  return (
    <div
      ref={box}
      onPointerMove={(event) => {
        if (still || event.pointerType === "touch") return;
        const area = event.currentTarget.getBoundingClientRect();
        leanX.set((event.clientX - area.left - area.width / 2) * 0.07);
        leanY.set((event.clientY - area.top - area.height / 2) * 0.07);
      }}
      onPointerLeave={() => {
        leanX.set(0);
        leanY.set(0);
      }}
      className="relative mx-auto aspect-square w-full max-w-[560px]"
    >
      <div
        className={`absolute inset-[18.5%] overflow-hidden rounded-full border-2 border-emerald-400/50 transition-opacity duration-500 ${
          liquid ? "opacity-0" : ""
        }`}
      >
        <Image
          src="/assets/personal.jpeg"
          alt="Abdulrahman Elsharqawi"
          width={828}
          height={1242}
          sizes="(min-width: 1024px) 560px, 90vw"
          priority
          className="h-full w-full scale-[1.25] object-cover object-[50%_6%]"
        />
      </div>
      <canvas
        ref={canvas}
        aria-hidden="true"
        style={{ inset: `${-BLEED * 100}%`, width: `${100 + BLEED * 200}%`, height: `${100 + BLEED * 200}%` }}
        className="pointer-events-none absolute max-w-none opacity-0 transition-opacity duration-500"
      />
      {drops.map((drop) => (
        <DropHandle key={drop.name} drop={drop} liquid={liquid} />
      ))}
    </div>
  );
}
