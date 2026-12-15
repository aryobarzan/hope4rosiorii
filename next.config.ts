import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Sent with every response. HSTS is missing on purpose: Vercel adds it itself.
const securityHeaders = [
  // No other site may show ours in a frame, where it could trick visitors into
  // clicking things (clickjacking). X-Frame-Options says the same to old
  // browsers. If Sanity's live preview is ever wanted, it needs the studio's
  // address here, and X-Frame-Options has to go (it cannot name an address).
  // Scripts and styles are not restricted: that needs a full policy.
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  // Files are only used as the type we declare, never as a guessed one
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other sites learn our domain, not which page (or ?dog=) a visitor was on.
  // Browsers already default to this; YouTube's player needs the domain.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Device features the site never uses, also switched off for embeds
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  // No "X-Powered-By: Next.js" header: visitors do not need to know
  poweredByHeader: false,
  headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "globals.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
