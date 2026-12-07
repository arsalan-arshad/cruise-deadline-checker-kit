import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SkipLink } from "@/components/SkipLink";
import { absoluteUrl, getSiteUrl } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const ogImage = absoluteUrl("/social/og-default.png");

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Cruise Claim Deadline Checker",
    template: "%s | Cruise Claim Deadline Checker",
  },
  description:
    "See written-notice and suit-filing deadlines from cruise ticket contracts. Not legal advice.",
  applicationName: "Cruise Claim Deadline Checker",
  authors: [{ name: "ArsalanDev", url: "https://arsalandev.studio" }],
  creator: "ArsalanDev",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  alternates: {
    canonical: absoluteUrl("/"),
  },
  openGraph: {
    type: "website",
    siteName: "Cruise Claim Deadline Checker",
    title: "Cruise Claim Deadline Checker",
    description:
      "Shows notice and suit deadlines from each cruise line's published ticket contract. Information only, not legal advice.",
    url: absoluteUrl("/"),
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: "Cruise Claim Deadline Checker — notice and suit dates from published ticket contracts",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cruise Claim Deadline Checker",
    description:
      "Shows notice and suit deadlines from each cruise line's published ticket contract. Information only, not legal advice.",
    images: [ogImage],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[var(--background)] text-[var(--foreground)]">
        <SkipLink />
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
