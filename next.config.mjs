import createNextIntlPlugin from "next-intl/plugin";

const config = {
  distDir: ".next",
  poweredByHeader: false,
  allowedDevOrigins: ["localhost", "*.localhost", "127.0.0.1", "[::1]", "::1"],
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  redirects: async () => [
    { source: "/:locale(en|mm)/products/:path*", destination: "/:locale/features/:path*", permanent: false },
    { source: "/:locale(en|mm)/insights/:path*", destination: "/:locale/blog/:path*", permanent: false },
    { source: "/:locale(en|mm)/manuals/:path*", destination: "/:locale/manual/:path*", permanent: false },
  ],
  headers: async () => [{
    source: "/(.*)",
    headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "DENY" },
    ],
  }],
};
export default createNextIntlPlugin()(config);
