import { describe, expect, it } from "vitest";
import type { Tour } from "../data/tours";
import {
  agencySchema,
  breadcrumbSchema,
  faqSchema,
  isIndexable,
  journeyDescription,
  journeyListSchema,
  journeyTitle,
  jsonLd,
  tripSchema,
  websiteSchema,
} from "./seo";

const base = "https://example.com";

const tour: Tour = {
  id: "hills",
  name: "Tea Hills",
  destination: "Kerala",
  region: "Kerala",
  style: "Family",
  days: 2,
  nights: 1,
  image: "destinations/hills.jpg",
  alt: "Green hills",
  places: ["Munnar"],
  route: "Kochi → Munnar",
  description: "A short hill break.",
  pace: "Easy",
  ideal: "Families",
  highlights: "Tea gardens",
  itinerary: ["Drive up.", "Drive back."],
};

describe("search listing", () => {
  it("lists the real site but not previews or builds without an address", () => {
    expect(isIndexable("https://cantytours.com")).toBe(true);
    expect(isIndexable("https://someone.github.io/canty-tours-uat")).toBe(
      false,
    );
    expect(isIndexable("")).toBe(false);
    expect(isIndexable("not an address")).toBe(false);
  });

  it("titles a journey with its length and where it goes", () => {
    expect(journeyTitle(tour)).toBe("Tea Hills: 2-day Kerala tour");
    expect(journeyTitle({ ...tour, destination: "", region: "North" })).toBe(
      "Tea Hills: 2-day North India tour",
    );
  });

  it("describes a journey with its route and keeps the price on request", () => {
    expect(journeyDescription(tour)).toBe(
      "A short hill break. Sample 2 days / 1 night itinerary: Kochi → Munnar. Shaped around you, price on request.",
    );
    expect(journeyDescription({ ...tour, description: "" })).toMatch(
      /^Sample 2 days/,
    );
  });
});

describe("schema.org data", () => {
  it("escapes < so the data can't close its script tag", () => {
    expect(jsonLd({ a: "</script>" })).toBe('{"a":"\\u003c/script>"}');
  });

  it("links the site and each journey to the same business", () => {
    const id = agencySchema(base, "About")["@id"];
    expect(id).toBe("https://example.com/#agency");
    expect(websiteSchema(base).publisher).toEqual({ "@id": id });
    expect(tripSchema(base, tour).provider).toMatchObject({ "@id": id });
  });

  it("leaves addresses out when the site address is unknown", () => {
    expect(agencySchema("", "About")).not.toHaveProperty("url");
    expect(websiteSchema("")).not.toHaveProperty("url");
    expect(tripSchema("", tour)).not.toHaveProperty("image");
    expect(JSON.stringify(breadcrumbSchema("", tour))).not.toContain('"item":');
  });

  it("gives every question its answer", () => {
    expect(faqSchema([{ question: "Q?", answer: "A." }]).mainEntity).toEqual([
      {
        "@type": "Question",
        name: "Q?",
        acceptedAnswer: { "@type": "Answer", text: "A." },
      },
    ]);
  });

  it("lists journeys with their page addresses", () => {
    expect(journeyListSchema(base, [tour]).itemListElement).toEqual([
      {
        "@type": "ListItem",
        position: 1,
        name: "Tea Hills",
        url: "https://example.com/journeys/hills/",
      },
    ]);
  });

  it("ends the breadcrumb trail on the journey's page", () => {
    const items = breadcrumbSchema(base, tour).itemListElement as {
      name: string;
      item: string;
    }[];
    expect(items.map((i) => i.name)).toEqual(["Home", "Journeys", "Tea Hills"]);
    expect(items[1].item).toBe("https://example.com/journeys/");
    expect(items[2].item).toBe("https://example.com/journeys/hills/");
    expect(breadcrumbSchema(base).itemListElement).toHaveLength(2);
  });

  it("numbers a trip's days", () => {
    expect(tripSchema(base, tour).itinerary).toMatchObject({
      numberOfItems: 2,
      itemListElement: [
        { position: 1, name: "Day 1", description: "Drive up." },
        { position: 2, name: "Day 2", description: "Drive back." },
      ],
    });
  });
});
