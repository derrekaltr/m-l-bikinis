import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Monorepo: trace files from the repo root (apps/storefront -> root).
  outputFileTracingRoot: path.join(__dirname, "../../"),
  // No remote images are used — all placeholder imagery is CSS-rendered.
  images: {
    remotePatterns: [],
  },
};

export default nextConfig;
