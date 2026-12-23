import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // The Python runtime for Hackers Lobby sits in a folder named after its version, so browsers can keep it.
  headers: async () => [
    { source: "/python/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    { source: "/course/python/video/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
  ],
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
