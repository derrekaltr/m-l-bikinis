import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Monorepo root (avoids Next inferring the wrong root from stray lockfiles).
  outputFileTracingRoot: path.join(__dirname, "../.."),
};

export default nextConfig;
