import path from "node:path";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  turbopack: {
    root: path.join(__dirname),
  },
  devIndicators: false,
  experimental: {
    // The logo upload can be 1 MB, which is the default limit before form overhead.
    serverActions: { bodySizeLimit: "2mb" },
  },
  async headers() {
    return [
      {
        // /logo sets its own stricter policy, because it can serve an SVG.
        source: "/((?!logo$).*)",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
          {
            key: "Content-Security-Policy",
            value:
              `default-src 'self'; script-src 'self' 'unsafe-inline'${
                process.env.NODE_ENV !== "production" ? " 'unsafe-eval'" : ""
              }; ` +
              "style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://gof-formal-avatar.akamaized.net https://api.whiteoutstats.com; connect-src 'self'; " +
              "frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
          },
        ],
      },
    ];
  },
};

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

export default withNextIntl(nextConfig);
