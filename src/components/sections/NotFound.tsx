import { Button } from "@/components/ui/Button";
import { cx } from "@/lib/utils";
import styles from "./NotFound.module.css";

/** The "page not found" screen: a way back to the journeys instead of a dead end. */
export function NotFound() {
  return (
    <section className={styles.section} aria-labelledby="not-found-title">
      <div className={cx("wrap", styles.content)}>
        <p className="eyebrow light">PAGE NOT FOUND</p>
        <h1 id="not-found-title">This road ends here.</h1>
        <p>
          The page may have moved, or the address may be mistyped. Our Kerala
          journey ideas are a good place to pick the trail back up.
        </p>
        <div className={styles.actions}>
          <Button href="/#journeys" variant="orange" raised arrow>
            See Kerala journeys
          </Button>
          <Button href="/" variant="ghost">
            Back to home
          </Button>
        </div>
      </div>
    </section>
  );
}
