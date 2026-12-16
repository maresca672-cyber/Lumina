import type { CapacitorConfig } from "@capacitor/cli";

/**
 * iOS shell for LUMINA.
 *
 * webDir points at the static export produced by `npm run build:static`
 * (see README-IPA.md). Nothing here touches the web build — the same
 * React bundle runs in the browser and inside WKWebView.
 */
const config: CapacitorConfig = {
  appId: "app.lumina.console",
  appName: "LUMINA",
  webDir: "out",
  backgroundColor: "#08090D",
  ios: {
    contentInset: "automatic",
    backgroundColor: "#08090D",
    allowsLinkPreview: false,
    preferredContentMode: "mobile",
  },
  plugins: {
    Keyboard: { resize: "body" },
  },
};

export default config;
