import type { NextConfig } from "next";
const config: NextConfig = {
  poweredByHeader: false,

  devIndicators: false,
  experimental: { authInterrupts: true },
  env: { NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME },
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [448, 512, 640, 710, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [32, 64, 112, 160, 192, 224, 256, 320, 384],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/" + process.env.CLOUDINARY_CLOUD_NAME + "/image/upload/**",
      },
    ],
  },
  serverExternalPackages: ["@node-rs/argon2", "cloudinary"],
};
export default config;
