"use client";

import { DestinationCard } from "@/components/cards/DestinationCard";
import { useJourneys } from "@/components/JourneyProvider";
import { Carousel } from "@/components/ui/Carousel";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { morePlaces } from "@/data/destinations";
import { placeValue } from "@/data/places";
import { cx } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import styles from "./Destinations.module.css";

/** How long each place holds before the next slides in: long enough to read its card. */
const READING_TIME = 5000;

/**
 * Kerala destinations as a carousel that moves itself along, one place at a time. The cards
 * are the "Where to?" places from content/places, in the order the business sets in Pages
 * CMS, so adding a place there adds it here. Each card filters the journey grid to it.
 */
export function Destinations() {
  const { places, showDestination } = useJourneys();
  const kerala = places.filter((p) => (p.region ?? "Kerala") === "Kerala");

  return (
    <section id="destinations" className="section wrap">
      <SectionHeading
        eyebrow="ONE KERALA. SO MANY WAYS TO FEEL IT."
        title={
          <>
            Follow the green.
            <br />
            Find your happy place.
          </>
        }
        intro={
          <>
            From mist on the tea hills to a slow bend in the river.
            <br />
            Choose a place to explore the journeys that take you there.
          </>
        }
      />
      <Carousel
        label="Places to discover in Kerala"
        noun="places"
        autoplayMs={READING_TIME}
        className={cx(styles.carousel, "reveal")}
      >
        {kerala.map((place) => (
          <DestinationCard
            key={place.name}
            name={place.name}
            tagline={place.tagline}
            details={place.details}
            image={place.image}
            alt={place.alt}
            onClick={() => showDestination(placeValue(place))}
          />
        ))}
      </Carousel>
      <div className={cx(styles.more, "reveal")}>
        <span>A little further into Kerala</span>
        {morePlaces.map((p) => (
          <button
            type="button"
            key={p.destination}
            onClick={() => showDestination(p.destination)}
          >
            {p.destination} <Icon name="arrow" />
            <small>{p.details}</small>
          </button>
        ))}
      </div>
    </section>
  );
}
