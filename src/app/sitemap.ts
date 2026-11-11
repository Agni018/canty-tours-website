import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { siteUrl } from "@/lib/seo";
import { journeyPath } from "@/lib/utils";

// Written once at build time as sitemap.xml (the static export needs this).
export const dynamic = "force-static";

/** The home page and every journey's page, each with its photo, for search engines. */
export default function sitemap(): MetadataRoute.Sitemap {
  // A sitemap needs full addresses; builds without SITE_URL are only ever opened locally.
  const base = siteUrl || "http://localhost:3000";
  return [
    { url: `${base}/`, images: [`${base}/assets/kerala.jpg`] },
    ...getContent().tours.map((t) => ({
      url: `${base}${journeyPath(t.id)}`,
      images: [`${base}/assets/${t.image}`],
    })),
  ];
}
