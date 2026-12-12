import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Note: Next 16's cacheComponents (PPR) was enabled by the scaffold. HAWP is a
  // per-user, request-dynamic app (auth cookies on every dashboard route), so we
  // run conventional dynamic rendering for now and can revisit PPR for perf later.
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
