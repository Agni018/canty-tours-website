// What search engines and link previews read: page titles, the sitemap's addresses and the
// schema.org data on each page. No React or DOM here, so it is unit-tested in seo.test.ts.
// The data only repeats facts the pages show: no prices, ratings or availability.
import { phone, whatsappLink } from "../data/site";
import type { Tour } from "../data/tours";
import { durationText } from "./journeys";
import { journeyPath } from "./utils";

export const siteName = "Canty Tours";

/**
 * Public address of the site without a trailing slash (e.g. https://cantytours.com), set by the
 * deploy workflow; "" in builds without it. Server only: it is not sent to the browser.
 */
export const siteUrl = (process.env.SITE_URL ?? "").replace(/\/+$/, "");

/**
 * Only the real site is offered to search engines. Preview copies on *.github.io show the same
 * pages, so they ask not to be listed rather than compete with it.
 */
export function isIndexable(base: string): boolean {
  if (!base) return false;
  try {
    return !new URL(base).hostname.endsWith(".github.io");
  } catch {
    return false;
  }
}

/** JSON for a <script type="application/ld+json">; "<" is escaped so it can't close the tag. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Where a journey goes, for titles: "Kerala", "Goa", "North India". */
function tourArea(t: Tour): string {
  if (t.destination) return t.destination;
  return t.region === "Kerala" ? "Kerala" : `${t.region} India`;
}

/** Page title of a journey, e.g. "Marari Shore and Village Life: 3-day Kerala tour". */
export function journeyTitle(t: Tour): string {
  return `${t.name}: ${t.days}-day ${tourArea(t)} tour`;
}

/** Search-result text of a journey: what it is, where it goes and how it is sold. */
export function journeyDescription(t: Tour): string {
  return [
    t.description,
    `Sample ${durationText(t)} itinerary: ${t.route}.`,
    "Shaped around you, price on request.",
  ]
    .filter(Boolean)
    .join(" ");
}

type Schema = Record<string, unknown>;

/** Lets the schemas on different pages point at the same business. */
const agencyId = (base: string) => `${base}/#agency`;

/** The business. `base` is the site address, or "" to leave addresses out. */
export function agencySchema(base: string, description: string): Schema {
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: siteName,
    description,
    telephone: phone.tel,
    areaServed: ["Kerala", "India"],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "reservations",
      telephone: phone.tel,
      url: whatsappLink(),
      availableLanguage: "English",
    },
    ...(base && {
      "@id": agencyId(base),
      url: `${base}/`,
      image: `${base}/assets/kerala-960.jpg`,
    }),
  };
}

/** The site itself: gives search engines the name to show beside its results. */
export function websiteSchema(base: string): Schema {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    inLanguage: "en-IN",
    ...(base && {
      url: `${base}/`,
      publisher: { "@id": agencyId(base) },
    }),
  };
}

/** The questions and answers of the home page's FAQ. */
export function faqSchema(
  questions: { question: string; answer: string }[],
): Schema {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((q) => ({
      "@type": "Question",
      name: q.question,
      acceptedAnswer: { "@type": "Answer", text: q.answer },
    })),
  };
}

/** Every journey with its page, for the page that lists them all. */
export function journeyListSchema(base: string, tours: Tour[]): Schema {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Sample journeys",
    numberOfItems: tours.length,
    itemListElement: tours.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      ...(base && { url: `${base}${journeyPath(t.id)}` }),
    })),
  };
}

/** Path of the page that lists every journey. */
export const journeysPath = "/journeys/";

/** Photo for link previews. The 960px copy: WhatsApp skips preview images much over 300 KB. */
export const previewImage = {
  url: "assets/kerala-960.jpg",
  width: 960,
  height: 540,
  alt: "A traditional boat on Kerala’s palm-lined backwaters",
};

/** The trail shown above a page's title: Home › Journeys, then the journey on its own page. */
export function breadcrumbSchema(base: string, t?: Tour): Schema {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Journeys", path: journeysPath },
    ...(t ? [{ name: t.name, path: journeyPath(t.id) }] : []),
  ];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      ...(base && { item: `${base}${c.path}` }),
    })),
  };
}

/** A journey's route, day by day. */
export function tripSchema(base: string, t: Tour): Schema {
  return {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: t.name,
    description: t.description,
    touristType: t.ideal,
    ...(base && {
      url: `${base}${journeyPath(t.id)}`,
      image: `${base}/assets/${t.image}`,
    }),
    itinerary: {
      "@type": "ItemList",
      numberOfItems: t.itinerary.length,
      itemListElement: t.itinerary.map((day, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `Day ${i + 1}`,
        description: day,
      })),
    },
    provider: {
      "@type": "TravelAgency",
      name: siteName,
      telephone: phone.tel,
      ...(base && { "@id": agencyId(base) }),
    },
  };
}
