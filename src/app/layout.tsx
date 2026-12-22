import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import MetaPixel from "@/components/MetaPixel";
import GoogleAnalytics from "@/components/analytics/GoogleAnalytics";
import VisitorTracker from "@/components/analytics/VisitorTracker";
import { getCachedSystemSettings } from "@/lib/cache/cached-queries";
import { sanitizeCustomMarkup } from "@/lib/utils";

// Incremental Static Regeneration (ISR) - Cache on global Edge CDN for 24h (stale-while-revalidate)
export const revalidate = 86400;

const inter = Inter({ subsets: ["latin"], variable: '--font-inter', display: 'swap' });
const outfit = Outfit({ subsets: ["latin"], variable: '--font-outfit', display: 'swap' });

export async function generateMetadata(): Promise<Metadata> {
  const data = await getCachedSystemSettings();

  const siteName = data?.siteName || "CoderNestHQ";
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://codernesthq.online";
  const title = data?.siteTitle ? `${siteName} | ${data.siteTitle}` : `${siteName} | B2B Tech Agency & Image Processing SaaS`;

  return {
    title,
    description: "Elite B2B software agency and AI-powered image processing SaaS. Web development, SaaS builds, creative image studio, and client portal.",
    metadataBase: new URL(siteUrl),
    icons: data?.faviconUrl ? { icon: data.faviconUrl } : undefined,
    manifest: '/manifest.json',
    openGraph: {
      title,
      description: "Elite software agency + AI image studio. Build faster, look better.",
      type: "website",
      url: siteUrl,
      siteName,
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: "Elite software agency + AI image studio. Build faster, look better.",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    alternates: {
      canonical: siteUrl,
    },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const data = await getCachedSystemSettings();
  return {
    themeColor: data?.brandColor || '#3B82F6',
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const data = await getCachedSystemSettings();
  const primaryColor = data?.brandColor || '#3B82F6';
  const secondaryColor = data?.secondaryColor || '#00F2FE';
  const customHeaderScripts = sanitizeCustomMarkup(data?.customHeaderScripts);
  const customFooterScripts = sanitizeCustomMarkup(data?.customFooterScripts);
  const googleAdsScript = sanitizeCustomMarkup(data?.googleAdsScript);
  const impactTagScript = sanitizeCustomMarkup(data?.impactTagScript);


  const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://codernesthq.online";

  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning style={{ '--primary': primaryColor, '--secondary': secondaryColor } as React.CSSProperties}>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/icons/icon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/icons/icon-16x16.png" />
        <meta name="theme-color" content={data?.brandColor || '#3B82F6'} />
        {customHeaderScripts && (
          <script dangerouslySetInnerHTML={{ __html: customHeaderScripts }} />
        )}
        <meta name="impact-site-verification" content="25cd8034-8d91-4d43-ac56-e4b692ee4474" />
        {/* GA4 is handled by <GoogleAnalytics /> in the body — no inline init needed here */}
        <Script
          id="organization-json-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: data?.siteName || "CoderNestHQ",
              url: siteUrl,
              logo: data?.logoUrl || `${siteUrl}/icons/icon-512x512.png`,
              contactPoint: data?.primaryEmail ? {
                "@type": "ContactPoint",
                email: data.primaryEmail,
                contactType: "customer service",
                availableLanguage: "English"
              } : undefined
            })
          }}
        />
      </head>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {/* AuthProvider wraps everything — provides auth state to all client components */}
          <AuthProvider>
            {/* GA4 universal route tracker */}
            <GoogleAnalytics />
            <VisitorTracker />
            <Suspense fallback={null}>
              <MetaPixel />
            </Suspense>
            {children}
            <Toaster
              position="bottom-right"
              toastOptions={{
                style: {
                  background: "#1e293b",
                  color: "#f8fafc",
                  border: "1px solid rgba(255,255,255,0.1)",
                },
              }}
            />
          </AuthProvider>
        </ThemeProvider>
        {customFooterScripts && (
          <script dangerouslySetInnerHTML={{ __html: customFooterScripts }} />
        )}
        <Analytics />
        <SpeedInsights />
        {googleAdsScript && (
          <div dangerouslySetInnerHTML={{ __html: googleAdsScript }} />
        )}
        {impactTagScript && (
          <div dangerouslySetInnerHTML={{ __html: impactTagScript }} />
        )}
      </body>
    </html>
  );
}
