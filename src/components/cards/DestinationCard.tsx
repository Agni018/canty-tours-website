import { asset } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import styles from "./DestinationCard.module.css";

type DestinationCardProps = {
  name: string;
  /** Small line above the photo, e.g. MORNINGS IN THE MIST. Left out when the place has none. */
  tagline?: string;
  /** Small line under the name, e.g. "Tea gardens · Hill views · Cooler days". */
  details?: string;
  image: string;
  alt: string;
  onClick: () => void;
};

/** Large photo card for a Kerala destination. The first card in a grid spans wider on mobile. */
export function DestinationCard({
  name,
  tagline,
  details,
  image,
  alt,
  onClick,
}: DestinationCardProps) {
  return (
    <button type="button" className={styles.card} onClick={onClick}>
      <img src={asset(image)} alt={alt} loading="lazy" />
      {tagline && <span className={styles.top}>{tagline}</span>}
      <span className={styles.bottom}>
        <span>
          {name}
          {details && <small>{details}</small>}
        </span>
        <span className={styles.arrow}>
          <Icon name="arrow" />
        </span>
      </span>
    </button>
  );
}
