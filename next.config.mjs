/** @type {import('next').NextConfig} */

// Optional extra image host (e.g. a custom R2/CDN domain), e.g. "cdn.byssorg.com"
const extraHost = process.env.NEXT_PUBLIC_IMAGE_HOST;

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Fonts are loaded via <link> in the document head; skip build-time
  // inlining so builds never depend on fetching Google Fonts.
  optimizeFonts: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      // Cloudflare R2 public buckets (pub-xxxx.r2.dev)
      { protocol: "https", hostname: "**.r2.dev" },
      ...(extraHost ? [{ protocol: "https", hostname: extraHost }] : []),
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
