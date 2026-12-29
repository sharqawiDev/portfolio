// Puts Skia's WebAssembly file where the browser can fetch it. Runs after every install.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";

const source = "node_modules/canvaskit-wasm";
const { version } = JSON.parse(readFileSync(`${source}/package.json`, "utf8"));
const target = `public/canvaskit/${version}`;

mkdirSync(target, { recursive: true });
copyFileSync(`${source}/bin/canvaskit.wasm`, `${target}/canvaskit.wasm`);
