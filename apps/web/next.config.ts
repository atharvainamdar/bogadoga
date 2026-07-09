import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@bogadoga/core",
    "@bogadoga/db",
    "@bogadoga/gate",
    "@bogadoga/agents",
    "@bogadoga/ui",
  ],
  serverExternalPackages: ["better-sqlite3"],
};

export default nextConfig;
