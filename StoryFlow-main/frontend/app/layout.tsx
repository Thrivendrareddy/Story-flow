import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import Script from "next/script";

import "./globals.css";
import { AuthProvider } from "@/components/auth-provider";
import { MobileInstallInlineButton, MobileInstallStickyBar } from "@/components/mobile-install-prompt";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { requiredPublicAppUrl } from "@/lib/server/url";
import { SiteHeader } from "@/components/site-header";
import { ThemeProvider } from "@/components/theme-provider";
import { getThemeBootstrapScript } from "@/lib/theme";

export const dynamic = "force-dynamic";

const PUBLIC_APP_URL = requiredPublicAppUrl();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#2f5c7d" },
    { media: "(prefers-color-scheme: dark)", color: "#0c1623" },
  ],
};

export const metadata: Metadata = {
  title: {
    default: "StoryFlow | AI Inspired English Learning",
    template: "%s | StoryFlow",
  },
  description:
    "Build your daily English reading habit through calm, cinematic lessons on communication maturity and emotional intelligence.",
  metadataBase: new URL(PUBLIC_APP_URL),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: PUBLIC_APP_URL,
    siteName: "StoryFlow",
    title: "StoryFlow | AI Inspired English Learning",
    description:
      "Build your daily English reading habit through calm, cinematic lessons on communication maturity and emotional intelligence.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "StoryFlow social preview image",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "StoryFlow | AI Inspired English Learning",
    description:
      "Build your daily English reading habit through calm, cinematic lessons on communication maturity and emotional intelligence.",
    images: ["/opengraph-image"],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "StoryFlow",
  },
  icons: {
    apple: "/icons/icon-192.png",
  },
  manifest: "/manifest.webmanifest",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <body className="min-h-screen bg-ambient text-skyglass-700" suppressHydrationWarning>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:text-skyglass-700"
        >
          Skip to main content
        </a>
        <script
          id="theme-bootstrap"
          nonce={nonce}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: getThemeBootstrapScript() }}
        />
        <Script src="/pwa-register.js" nonce={nonce} strategy="afterInteractive" />
        <ThemeProvider>
          <AuthProvider>
            <div className="background-orbs" aria-hidden="true" />
            <SiteHeader />
            <main
              id="main-content"
              className="relative mx-auto w-full max-w-none px-3 pb-[calc(9.5rem+env(safe-area-inset-bottom,0px))] pt-4 sm:max-w-6xl sm:px-6 sm:pb-8 sm:pt-8"
            >
              {children}
            </main>
            <footer className="mx-auto mt-6 hidden w-full max-w-6xl px-4 pb-[calc(8rem+env(safe-area-inset-bottom,0px))] text-xs text-skyglass-700/80 sm:block sm:px-6 sm:pb-8">
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                  <a className="underline underline-offset-2" href="/privacy">
                    Privacy Policy
                  </a>
                  <a className="underline underline-offset-2" href="/terms">
                    Terms of Use
                  </a>
                  <a className="underline underline-offset-2" href="/debug">
                    Debug Checklist
                  </a>
                </div>

                <div className="hidden sm:block">
                  <MobileInstallInlineButton />
                </div>
              </div>
            </footer>
            <MobileInstallStickyBar />
            <MobileBottomNav />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
