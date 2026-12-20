import "./globals.css";
import localFont from "next/font/local";
const GeistSans = localFont({
  src: "./fonts/geist-latin.woff2",
  weight: "400 700",
  display: "swap",
  fallback: ["GeistExtended", "Arial", "sans-serif"],
});
import { headers } from "next/headers";
import { Theme } from "@/components/providers/theme";
import { Gestures } from "@/components/layout/gestures";
import { env } from "@/lib/env/server-env";
import { brand } from "@/config/media";
export const metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
  title: "MISSING ERA",
  // An explicit icons field replaces the apple-icon file convention, so it is listed here.
  icons: { icon: brand("icon-96"), apple: "/apple-icon.png" },
  appleWebApp: { title: "MISSING ERA" },
};
export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#06111f" },
    { media: "(prefers-color-scheme: light)", color: "#f1f6fc" },
  ],
  // App-like feel on phones: no pinch or input-focus zoom (owner's request).
  maximumScale: 1,
  userScalable: false,
};
export default async function Root({
  children,
}: {
  children: React.ReactNode;
}) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html lang="en" suppressHydrationWarning className={GeistSans.className}>
      <body>
        {process.env.NODE_ENV === "production" && (
          <script nonce={nonce}>
            {/* A new URL per deploy installs a fresh worker that drops the old caches. */}
            {`navigator.serviceWorker?.register("/sw.js?v=${process.env.VERCEL_GIT_COMMIT_SHA ?? "1"}",{updateViaCache:"none"})`}
          </script>
        )}
        <Theme nonce={nonce}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-base"
          >
            Skip to content
          </a>
          {children}
          <Gestures />
        </Theme>
      </body>
    </html>
  );
}
