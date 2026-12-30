import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [{ source: "/today", destination: "/dashboard", permanent: true }];
  },
};

export default nextConfig;
