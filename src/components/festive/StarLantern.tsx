import { cx } from "@/lib/utils";
import styles from "./StarLantern.module.css";

const POINTS = 5;
const OUTER = 50;
const INNER = 21;

/** The star's outline: tips and notches in turn, clockwise from the top. */
const corners = Array.from({ length: POINTS * 2 }, (_, i) => {
  const angle = (i * Math.PI) / POINTS - Math.PI / 2;
  const radius = i % 2 ? INNER : OUTER;
  return [Math.cos(angle) * radius, Math.sin(angle) * radius].map(
    (n) => Math.round(n * 10) / 10,
  );
});

/** Pinholes punched along the middle of each point, smaller towards the tip. */
const pinholes = corners
  .filter((_, i) => i % 2 === 0)
  .flatMap(([x, y]) =>
    [0.34, 0.48, 0.61, 0.73].map((at, i) => ({
      cx: Math.round(x * at * 10) / 10,
      cy: Math.round(y * at * 10) / 10,
      r: 2.6 - i * 0.5,
    })),
  );

type StarLanternProps = {
  /** Colour of the paper. */
  paper: "saffron" | "marigold" | "cream" | "green";
  className?: string;
};

/**
 * A Kerala Christmas star: the folded paper lantern hung outside homes in December. It drops in
 * on its string, lights up and sways. The parent sets its place and size through --size,
 * --string (length of the string) and --delay.
 */
export function StarLantern({ paper, className }: StarLanternProps) {
  return (
    <div className={cx(styles.lantern, styles[paper], className)}>
      <div className={styles.sway}>
        <span className={styles.string} />
        <span className={styles.glow} />
        <svg className={styles.star} viewBox="-52 -52 104 128">
          {/* Paper streamers under the two lower points. */}
          <path
            className={styles.streamers}
            d="M-29 41q-5 9 0 17t-1 15M29 41q5 9 0 17t1 15M-26 41q-2 8 2 15M26 41q2 8-2 15"
          />
          {/* Each point is folded down the middle: one side catches the light. */}
          {corners.map(([x, y], i) => {
            const [nextX, nextY] = corners[(i + 1) % corners.length];
            return (
              <path
                key={i}
                className={i % 2 ? styles.shade : styles.lit}
                d={`M0 0L${x} ${y}L${nextX} ${nextY}Z`}
              />
            );
          })}
          <circle className={styles.bulb} r="19" />
          {pinholes.map((hole, i) => (
            <circle key={i} className={styles.pinhole} {...hole} />
          ))}
        </svg>
      </div>
    </div>
  );
}
