import type { NextConfig } from "next";

// Set STATIC_EXPORT=1 when building for cPanel (PHP backend, static HTML).
// Vercel deployments run as a normal Next.js app with the Node API routes.
const isStaticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(isStaticExport
    ? { output: "export", trailingSlash: true, images: { unoptimized: true } }
    : {}),

  // Local-dev proxy: forward /api/* → PHP on XAMPP (only when STATIC_EXPORT is NOT set)
  async rewrites() {
    if (isStaticExport || process.env.NODE_ENV === "production") return [];
    return [
      { source: "/api/:path*", destination: "http://admissions.local/api/:path*" },
    ];
  },

  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
