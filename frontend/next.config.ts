import type { NextConfig } from "next";

// Where the Savana API runs. Fixed at build time, because rewrites are part of the build output
// (in Docker this is the internal address `http://savana-api:3100`).
const apiBase = (process.env.SAVANA_API_URL ?? "http://localhost:3100").replace(/\/$/, "");

const nextConfig: NextConfig = {
  // Lets other devices on the local network open the dev server (Next blocks cross-origin dev requests by default).
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  // The browser only ever talks to this site: uploaded photos (`/storage/*`) and the admin panel's
  // API calls (`/api/*`) are passed on to the API, so no backend address is exposed or needed in CORS.
  async rewrites() {
    return [
      { source: "/storage/:path*", destination: `${apiBase}/storage/:path*` },
      { source: "/api/:path*", destination: `${apiBase}/:path*` },
    ];
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
