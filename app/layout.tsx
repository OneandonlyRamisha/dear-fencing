import type { Metadata, Viewport } from "next";
import "./globals.css";

// TODO: replace with your production domain once deployed
const SITE_URL = "https://dearfencing.com";

export const viewport: Viewport = {
  themeColor: "#08080d",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Dear Fencing",
  description:
    "Dear Fencing — a cinematic story of mastery, told through motion. Follow the blade.",
  keywords: [
    "fencing",
    "swordsmanship",
    "épée",
    "foil",
    "sabre",
    "martial arts",
    "Dear Fencing",
    "luka ramishvili",
  ],
  authors: [{ name: "Dear Fencing" }],
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "Dear Fencing",
    description: "A cinematic story of mastery, told through motion.",
    siteName: "Dear Fencing",
    url: SITE_URL,
    type: "website",
    // TODO: add an og-image.jpg to /public and uncomment:
    // images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Dear Fencing" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dear Fencing",
    description: "A cinematic story of mastery, told through motion.",
    // TODO: add an og-image.jpg to /public and uncomment:
    // images: ["/og-image.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
