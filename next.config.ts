import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

  // Extra hosts allowed to load the dev server, e.g. your computer's network IP
  // when testing on a phone. Comma-separated, set in .env.local:
  //   ALLOWED_DEV_ORIGINS=192.168.1.201
  allowedDevOrigins: (process.env.ALLOWED_DEV_ORIGINS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),

  turbopack: {
    // This folder is the project root, even if a parent folder has its own package-lock.json.
    root: path.resolve(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
