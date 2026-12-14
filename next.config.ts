import type { NextConfig } from "next";
import { LOCALES } from "./src/shared/i18n/config";

/**
 * Google Analytics 4 (src/shared/components/GoogleAnalytics.tsx) runs on every page. These
 * are the hosts Google lists for GA4 under a Content-Security-Policy.
 */
const ANALYTICS_IMAGES = "https://*.google-analytics.com https://*.googletagmanager.com";
const ANALYTICS_FETCH =
  "https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com";

/** What every page's CSP holds: who may frame the site, and a few injection sinks. */
const BASE_CSP = [
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
  "form-action 'self'",
];

/**
 * Each game's own CSP. None has a `script-src`, since a script policy would need nonces
 * (which conflict with static pages) or `'unsafe-inline'`.
 * - Spindle has no `img-src`/`connect-src`/`frame-src`: the YouTube player (the IFrame API
 *   pulls scripts, frames and images from YouTube) is the whole game, so the policy stays
 *   out of its way. The home page has the same narrow policy.
 * - Filmdle loads posters from Wikimedia and a film's details from Wikipedia's REST API in
 *   each language; Memeler hot-links its pictures from Know Your Meme's CDN. Their images
 *   send no Referer at all (`referrerPolicy="no-referrer"` on each <img>), so the address
 *   of the page a player is on never reaches those sites.
 */
const GAME_CSP: Record<string, string[]> = {
  filmdle: [
    `img-src 'self' data: blob: https://upload.wikimedia.org ${ANALYTICS_IMAGES}`,
    `connect-src 'self' ${LOCALES.map((l) => `https://${l}.wikipedia.org`).join(" ")} ${ANALYTICS_FETCH}`,
  ],
  memeler: [
    `img-src 'self' data: blob: https://i.kym-cdn.com ${ANALYTICS_IMAGES}`,
    `connect-src 'self' ${ANALYTICS_FETCH}`,
  ],
};

/**
 * Security headers for every response:
 * - The Referrer-Policy must keep sending the origin: YouTube refuses to play embeds
 *   that arrive without a Referer (so never `no-referrer`).
 * - The Permissions-Policy turns off only features no game uses. Leave `autoplay` and
 *   `encrypted-media` alone, because Spindle's embedded player relies on them.
 */
const securityHeaders = (csp: string[]) => [
  { key: "Content-Security-Policy", value: csp.join("; ") },
  // For old browsers that ignore `frame-ancestors`.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  headers() {
    // Next applies every matching rule in order, so a game's rule replaces the CSP of the first.
    return [
      { source: "/:path*", headers: securityHeaders(BASE_CSP) },
      ...Object.entries(GAME_CSP).map(([game, csp]) => ({
        source: `/:lang/${game}/:path*`,
        headers: securityHeaders([...BASE_CSP, ...csp]),
      })),
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
