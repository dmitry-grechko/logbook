import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_AUTH_ENABLED: process.env.AUTH_GOOGLE_ID ? "true" : "",
  },
};

export default nextConfig;
