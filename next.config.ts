import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  env: {
        // Deklarasikan secret di sini untuk memastikan Edge Runtime (Middleware) dapat membacanya
        JWT_SECRET: process.env.JWT_SECRET,
    },
};

export default nextConfig;
