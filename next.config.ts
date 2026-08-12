import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow LAN devices (e.g. a phone on the same WiFi) to load dev chunks.
  // Next.js dev blocks cross-origin requests to /_next/* by default.
  // `*` matches exactly one IP segment; 192.168.*.* covers common home subnets.
  // If your router uses another private range (e.g. 10.x or 172.16-31.x),
  // add that pattern here too.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.16.*.*", "172.17.*.*", "172.18.*.*", "172.19.*.*", "172.20.*.*", "172.21.*.*", "172.22.*.*", "172.23.*.*", "172.24.*.*", "172.25.*.*", "172.26.*.*", "172.27.*.*", "172.28.*.*", "172.29.*.*", "172.30.*.*", "172.31.*.*"],
  poweredByHeader: false,
  async headers() {
    return [
      // HTML pages and unhashed public/metadata files: revalidate on every
      // visit (no-cache) so a freshly deployed build is picked up immediately.
      // (Hashed /_next/static assets already get `immutable` from Next itself.)
      {
        source: "/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }],
      },
      // Security best practices for every response.
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
