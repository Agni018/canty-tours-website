import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JourneyDetail } from "@/components/sections/JourneyDetail";
import { JsonLd } from "@/components/ui/JsonLd";
import { getContent } from "@/lib/content";
import { relatedTours } from "@/lib/journeys";
import {
  breadcrumbSchema,
  journeyDescription,
  journeyTitle,
  siteName,
  siteUrl,
  tripSchema,
} from "@/lib/seo";

// One page per journey, built ahead of time; any other id is a 404 (the static export needs this).
export const dynamicParams = false;

export function generateStaticParams() {
  return getContent().tours.map((t) => ({ id: t.id }));
}

type Props = { params: Promise<{ id: string }> };

async function tourFor(params: Props["params"]) {
  const { id } = await params;
  return getContent().tours.find((t) => t.id === id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await tourFor(params);
  if (!t) return {};
  // The layout's title template adds the business name; link previews need it spelt out.
  const title = journeyTitle(t);
  const fullTitle = `${title} | ${siteName}`;
  const description = journeyDescription(t);
  const image = { url: `assets/${t.image}`, alt: t.alt };
  return {
    title,
    description,
    openGraph: {
      type: "website",
      siteName,
      locale: "en_IN",
      title: fullTitle,
      description,
      // Absolute preview URLs are only added when the site's address is known (see app/layout.tsx).
      ...(siteUrl && { url: "./", images: [image] }),
    },
    twitter: {
      card: siteUrl ? "summary_large_image" : "summary",
      title: fullTitle,
      description,
    },
  };
}

export default async function JourneyPage({ params }: Props) {
  const t = await tourFor(params);
  if (!t) notFound();

  return (
    <>
      {/* Search data: the route and the breadcrumb trail (see src/lib/seo.ts). */}
      <JsonLd data={tripSchema(siteUrl, t)} />
      <JsonLd data={breadcrumbSchema(siteUrl, t)} />
      <JourneyDetail tour={t} related={relatedTours(getContent().tours, t)} />
    </>
  );
}
