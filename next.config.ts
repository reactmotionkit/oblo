import type { NextConfig } from "next"

/*
 * Optional: TEMPLATE_BASE_PATH=/some/path builds a static export served under that path (next build
 * writes out/). Unset, the app builds and runs as usual.
 */
const basePath = process.env.TEMPLATE_BASE_PATH
const underBasePath: NextConfig = basePath
  ? {
      basePath,
      output: "export",
      trailingSlash: true,
      images: { unoptimized: true },
      env: { NEXT_PUBLIC_BASE_PATH: basePath },
    }
  : {}

const nextConfig: NextConfig = {
  ...underBasePath,
  reactStrictMode: true,
  poweredByHeader: false,
  agentRules: false,
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
}

export default nextConfig
