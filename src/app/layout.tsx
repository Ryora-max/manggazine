import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "@/styles/globals.css";
import { SITUS } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || SITUS.base),
  title: {
    default: "Manggazine — Suara Pinggir dari Kota Mangga, Indramayu",
    template: "%s | Manggazine",
  },
  description: "MANGG(A) ZINE / Manggazine adalah kolektif zine dan media warga dari Indramayu: kabar kota, budaya, literasi, pesisir, dan suara pinggir yang menolak diam.",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Manggazine",
  },
  robots: { index: true, follow: true },
  other: {
    "redaksi-email": SITUS.email,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#101012",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="preload" href="/fonts/anton-normal-400-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/alfa-slab-one-normal-400-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/archivo-normal-400-700-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
{/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/fonts/fonts.css" />
      </head>
      <body>
        <a className="skip" href="#konten">Lewati ke konten utama</a>
        {children}
        <Script id="app-js" src="/assets/js/app.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}