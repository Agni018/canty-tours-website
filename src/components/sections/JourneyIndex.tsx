import Link from "next/link";
import { TourCard } from "@/components/cards/TourCard";
import { Button } from "@/components/ui/Button";
import type { Tour } from "@/data/tours";
import { journeyGroups } from "@/lib/journeys";
import { cx } from "@/lib/utils";
import styles from "./JourneyIndex.module.css";

type JourneyIndexProps = {
  tours: Tour[];
};

/**
 * The "all journeys" page: every sample journey as a card, Kerala first and the rest of India
 * after it. The home page's grid filters and compares; this one simply lists.
 */
export function JourneyIndex({ tours }: JourneyIndexProps) {
  return (
    <>
      <header className={styles.hero}>
        <div className="wrap">
          <nav aria-label="Breadcrumb">
            <ol className={styles.crumbs}>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-current="page">Journeys</li>
            </ol>
          </nav>
          <p className="eyebrow light">{`${tours.length} SAMPLE JOURNEYS`}</p>
          <h1>Kerala itineraries, and journeys across India.</h1>
          <p>
            Hill stations, backwaters, beaches and heritage towns, each as a
            day-by-day route. Open one to see the plan, then make it your own.
          </p>
        </div>
      </header>

      {journeyGroups(tours).map((g) => (
        <section
          key={g.id}
          className={cx("section", styles.group)}
          aria-labelledby={`${g.id}-title`}
        >
          <div className="wrap">
            <h2 id={`${g.id}-title`}>{g.title}</h2>
            <div className={styles.grid}>
              {g.tours.map((t) => (
                <TourCard key={t.id} tour={t} />
              ))}
            </div>
          </div>
        </section>
      ))}

      <section className={cx("section wrap", styles.plan)}>
        <h2>Not quite your route?</h2>
        <p>
          Tell us your dates, who’s travelling and what you’d like to see, and
          we’ll shape a journey around you.
        </p>
        <Button href="/#plan" variant="orange" raised arrow>
          Plan my trip
        </Button>
        <p className="fineprint">
          Every journey is a sample route, shaped around you. Prices are on
          request: hotels, activities and availability are confirmed in your
          personalised quotation. Flights are not assumed to be included.
        </p>
      </section>
    </>
  );
}
