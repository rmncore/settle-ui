import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Static HTML in out/, served by Cloudflare Pages. No server features are used.
  output: "export",
};

export default nextConfig;
