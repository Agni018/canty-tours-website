import { jsonLd } from "@/lib/seo";

type JsonLdProps = {
  /** A schema.org object (see src/lib/seo.ts). */
  data: unknown;
};

/** Search data for a page, read by search engines and invisible to visitors. */
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLd(data) }}
    />
  );
}
