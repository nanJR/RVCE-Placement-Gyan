import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite (the built-in demo database) ships a WebAssembly build of Postgres; keep it out of the bundler.
  serverExternalPackages: ["@electric-sql/pglite"],
  experimental: {
    serverActions: { bodySizeLimit: "4mb" }, // resume PDFs
  },
};

export default nextConfig;
