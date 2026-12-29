import { readFileSync } from "node:fs";

const { version } = JSON.parse(
  readFileSync(new URL("./node_modules/canvaskit-wasm/package.json", import.meta.url), "utf8")
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: { NEXT_PUBLIC_CANVASKIT_VERSION: version },
  webpack: (config) => {
    // CanvasKit's loader mentions Node modules it never uses in the browser.
    config.resolve.fallback = { ...config.resolve.fallback, fs: false, path: false };
    return config;
  },
  async headers() {
    return [
      {
        // The version is part of the path, so the file can be cached for good.
        source: "/canvaskit/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
