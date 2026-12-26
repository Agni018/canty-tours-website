import type { Metadata } from "next";
import { JourneyIndex } from "@/components/sections/JourneyIndex";
import { JsonLd } from "@/components/ui/JsonLd";
import { getContent } from "@/lib/content";
import {
  breadcrumbSchema,
  journeyListSchema,
  previewImage,
  siteName,
  siteUrl,
} from "@/lib/seo";

// The layout's title template adds the business name; link previews need it spelt out.
const title = "Kerala Tour Itineraries & India Journeys";
const fullTitle = `${title} | ${siteName}`;
const description =
  "Every Canty Tours sample itinerary on one page: Kerala hills, backwaters, beaches and heritage, plus routes across India. Open any journey for its day-by-day plan.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    type: "website",
    siteName,
    locale: "en_IN",
    title: fullTitle,
    description,
    // Absolute preview URLs are only added when the site's address is known (see app/layout.tsx).
    ...(siteUrl && { url: "./", images: [previewImage] }),
  },
  twitter: {
    card: siteUrl ? "summary_large_image" : "summary",
    title: fullTitle,
    description,
  },
};

/** Every journey on one page, each linking to its own page. */
export default function JourneysPage() {
  const { tours } = getContent();
  return (
    <>
      {/* Search data: the list of journeys and the breadcrumb trail (see src/lib/seo.ts). */}
      <JsonLd data={journeyListSchema(siteUrl, tours)} />
      <JsonLd data={breadcrumbSchema(siteUrl)} />
      <JourneyIndex tours={tours} />
    </>
  );
}
