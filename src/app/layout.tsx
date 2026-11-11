import type { Metadata, Viewport } from "next";
import { Montserrat, Playfair_Display } from "next/font/google";
import type { ReactNode } from "react";
import { JourneyProvider } from "@/components/JourneyProvider";
import { PrivacyDialog } from "@/components/overlays/PrivacyDialog";
import { Toast } from "@/components/overlays/Toast";
import { Footer } from "@/components/sections/Footer";
import { Header } from "@/components/sections/Header";
import { JsonLd } from "@/components/ui/JsonLd";
import { getContent } from "@/lib/content";
import {
  agencySchema,
  isIndexable,
  siteName,
  siteUrl,
  websiteSchema,
} from "@/lib/seo";
import "./globals.css";

// Self-hosted at build time by next/font (no request to Google from the visitor's browser).
// Both are variable fonts, so every weight the CSS asks for is available.
const serif = Playfair_Display({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});
const sans = Montserrat({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans",
});

// The words people search with come first; search results cut titles near 60 characters and
// descriptions near 160.
const title = `Kerala Tour Packages & Custom Holidays | ${siteName}`;
const description =
  "Kerala tour packages shaped around you: Munnar, Alleppey houseboats, Thekkady, Wayanad and the coast. Compare sample itineraries or plan a trip across India.";

// Link previews (WhatsApp, social) need absolute image URLs, so builds without the site's
// address (siteUrl) leave the image out rather than point at the wrong host.
// The 960px copy: WhatsApp skips preview images much over 300 KB.
const previewImage = {
  url: "assets/kerala-960.jpg",
  width: 960,
  height: 540,
  alt: "A traditional boat on Kerala’s palm-lined backwaters",
};

export const metadata: Metadata = {
  // Other pages give their own title; the template adds the business name to it.
  title: { default: title, template: `%s | ${siteName}` },
  description,
  applicationName: siteName,
  category: "travel",
  // Each page names its own address as the one to list ("./" is the page being built), so
  // copies reached through ?filters or campaign tags count as the same page.
  ...(siteUrl && {
    metadataBase: new URL(`${siteUrl}/`),
    alternates: { canonical: "./" },
  }),
  robots: isIndexable(siteUrl)
    ? {
        index: true,
        follow: true,
        googleBot: { "max-image-preview": "large", "max-snippet": -1 },
      }
    : { index: false, follow: false },
  openGraph: {
    type: "website",
    siteName,
    locale: "en_IN",
    title,
    description,
    ...(siteUrl && { url: "./", images: [previewImage] }),
  },
  twitter: {
    card: siteUrl ? "summary_large_image" : "summary",
    title,
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#0b3b2e",
};

/** Every page: header, footer and the site-wide dialogs around the page content. */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body>
        {/* Search data: the business and the site (see src/lib/seo.ts). */}
        <JsonLd data={agencySchema(siteUrl, description)} />
        <JsonLd data={websiteSchema(siteUrl)} />
        <JourneyProvider content={getContent()}>
          <a className="skip" href="#main">
            Skip to content
          </a>
          <Header />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <Footer />
          <PrivacyDialog />
          <Toast />
        </JourneyProvider>
      </body>
    </html>
  );
}
