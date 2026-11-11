import type { MetadataRoute } from "next";
import { isIndexable, siteUrl } from "@/lib/seo";

// Written once at build time as robots.txt (the static export needs this).
export const dynamic = "force-static";

/** Every page is open to search engines; the sitemap is named only for the real site. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(isIndexable(siteUrl) && { sitemap: `${siteUrl}/sitemap.xml` }),
  };
}
