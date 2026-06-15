import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "www.google.com" },
      { protocol: "https", hostname: "*.my.id" },
      { protocol: "https", hostname: "*.me" },
      { protocol: "https", hostname: "image.thum.io" },
      { protocol: "https", hostname: "t0.gstatic.com" },
    ],
  },
  // Allow TLS checks in server routes
  serverExternalPackages: ["tls", "net", "dns"],
};

export default nextConfig;
