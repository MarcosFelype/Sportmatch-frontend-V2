import type { NextConfig } from "next";

const apiBaseUrl = new URL(process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080");
const apiBasePath = apiBaseUrl.pathname.replace(/\/+$/, "");
const competitionImagePattern = new URL(
  `${apiBaseUrl.origin}${apiBasePath}/api/competicoes/**`,
);

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [competitionImagePattern],
  },
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
  },
  cacheComponents: false,
  partialPrefetching: false,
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
