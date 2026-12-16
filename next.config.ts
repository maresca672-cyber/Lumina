import type { NextConfig } from "next";

/**
 * Static export exists for one reason: producing the iOS app bundle.
 *
 *   LUMINA_STATIC=1 npx next build     →  out/   (webDir for Capacitor)
 *   npm run build                      →  normal server build for the web
 *
 * See README-IPA.md for the full iOS / KSign walkthrough.
 */
const isStatic = process.env.LUMINA_STATIC === "1";

const nextConfig: NextConfig = {
  ...(isStatic ? { output: "export" as const } : {}),
};

export default nextConfig;
