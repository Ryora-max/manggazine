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
  description: "Manggazine / Manggazine adalah kolektif zine dan media warga dari Indramayu: kabar kota, budaya, literasi, pesisir, dan suara pinggir yang menolak diam.",
  icons: { icon: "/logo.png" },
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
  themeColor: "#1A1A1A",
  colorScheme: "dark light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
<link rel="preload" href="/fonts/archivo-normal-400-700-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
<script id="theme-script" dangerouslySetInnerHTML={{ __html: `(function(){var t=localStorage.getItem("theme");var m=window.matchMedia("(prefers-color-scheme: dark)").matches;if(t){document.documentElement.classList.toggle("dark",t==="dark")}else if(m){document.documentElement.classList.add("dark")}})()` }} />
<link rel="preload" href="/fonts/newsreader-normal-400-700-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
<link rel="preload" href="/fonts/space-mono-normal-400-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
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
