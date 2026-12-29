# sharqawi.dev

The portfolio of Abdulrahman Elsharqawi, built with Next.js 14, TypeScript, TailwindCSS, Motion and Skia.

## Run it

```bash
npm install   # also copies Skia's WebAssembly file into public/canvaskit
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). `npm run build` makes the production build, and Vercel deploys every push to `main`.

## Where things are

| Path | What it holds |
| --- | --- |
| `data/profile.ts` | All jobs, skills, projects, certificates and links. Edit this to update the site. |
| `lib/shaders.ts` | The SkSL shaders: the aurora background and the liquid glass portrait |
| `lib/skia.ts` | `useSkia`, a hook that loads CanvasKit and runs a scene while it is on screen |
| `components/Aurora.tsx` | The background. It reacts to scroll, the pointer and the theme. |
| `components/LiquidPortrait.tsx` | The portrait. Motion drags the icons, and the shader follows them. |
| `components/SkillSphere.tsx` | The ball of icons you can throw |
| `components/Projects.tsx` | The row that vertical scrolling moves sideways |
| `components/DotText.tsx` | "Let's talk", drawn as dots on springs |

## How Skia is loaded

Skia is an extra, never a requirement. The page works as ordinary HTML first, and each canvas fades in once Skia is ready. It is not downloaded for visitors who prefer reduced motion, use data saver or have no WebGL 2. Canvases stop when they are off screen, and drop their resolution if frames run slow.

## Contact

sharqawi.dev@gmail.com, [GitHub](https://github.com/sharqawiDev), [LinkedIn](https://linkedin.com/in/sharqawiDev)
