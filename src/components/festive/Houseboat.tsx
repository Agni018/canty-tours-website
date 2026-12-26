import { cx } from "@/lib/utils";
import styles from "./Houseboat.module.css";

/** Fairy lights along the ridge of the roof and down both ends. */
const lights = [
  [447, 344],
  [454, 331],
  [466, 322],
  [482, 318],
  [499, 317],
  [516, 316],
  [533, 316],
  [550, 316],
  [567, 316],
  [584, 316],
  [601, 316],
  [618, 317],
  [635, 317],
  [652, 317],
  [668, 319],
  [682, 326],
  [691, 338],
  [696, 353],
  [698, 369],
  [698, 385],
];

/** The openings in the woven side, lit from inside. */
const openings = [
  "M464 389V352q0-13 10-13t11 14v38Z",
  "M491 392V354q0-14 10-14t11 14v40Z",
  "M517 395V340q1-14 11-14t11 14v57Z",
  "M548 388V357q1-14 14-14t15 15v31Z",
  "M586 390V359q1-15 20-15t21 16v32Z",
  "M645 405V352q3-26 27-26 21 3 22 34v44Z",
];

/** Where each opening's lamplight falls on the water: centre, top, width, length. */
const lamps = [
  [475, 414, 20, 52],
  [501, 418, 20, 58],
  [528, 421, 22, 72],
  [563, 425, 28, 60],
  [607, 430, 38, 68],
  [670, 437, 46, 78],
];

/** Lamplight broken up by the water: bars that thin out, wander and fade further from the boat. */
const reflections = lamps.flatMap(([x, y, width, length], lamp) =>
  Array.from({ length: 9 }, (_, i) => {
    const far = i / 9;
    const half = (width / 2) * (1 - far * 0.55) * (i % 2 ? 0.72 : 1);
    const wander = Math.sin(i * 2.3 + lamp * 1.7) * (1 + far * 5);
    return {
      x: Math.round((x + wander - half) * 10) / 10,
      y: Math.round((y + far * length) * 10) / 10,
      width: Math.round(half * 20) / 10,
      height: 3.4 - far * 1.8,
      opacity: Math.round((0.75 - far * 0.65) * 100) / 100,
    };
  }),
);

const baubles = [
  [718, 397, 1],
  [728, 399, 2],
  [721, 387, 2],
  [727, 383, 0],
  [715, 403, 0],
  [723, 375, 1],
  [733, 404, 1],
  [724, 405, 0],
];

/**
 * A kettuvallam dressed for Christmas, drawn over the one in the hero photo (assets/kerala.jpg,
 * in the photo's own 960 × 540 coordinates) so the intro can dissolve into the real boat.
 */
export function Houseboat() {
  return (
    <>
      <defs>
        <radialGradient id="festive-halo">
          <stop className={styles.halo} />
          <stop className={styles.haloEdge} offset="1" />
        </radialGradient>
        <linearGradient id="festive-lamp" x2="0" y2="1">
          <stop className={styles.lampTop} />
          <stop className={styles.lampLow} offset="1" />
        </linearGradient>
      </defs>
      <ellipse cx="585" cy="378" rx="250" ry="120" fill="url(#festive-halo)" />
      <g className={styles.reflections}>
        {reflections.map((bar) => (
          <rect key={`${bar.x}-${bar.y}`} rx={bar.height / 2} {...bar} />
        ))}
      </g>
      <path
        className={styles.roof}
        d="M442 389C441 346 449 322 474 318C530 315 620 315 670 317C691 321 699 348 698 406L640 402Z"
      />
      <path
        className={styles.thatch}
        d="M456 330C520 325 600 325 660 327M449 341C520 334 590 335 642 338M640 402C638 352 648 322 670 317M541 316C536 330 541 352 542 396M581 316C577 335 581 360 582 398"
      />
      {openings.map((d) => (
        <path key={d} fill="url(#festive-lamp)" d={d} />
      ))}
      {/* Rails across the lower half of the windows, and posts under the canopy. */}
      <path
        className={styles.rail}
        d="M463 377l23 3M490 380l23 3M547 384l31 3M585 388l43 3M645 392h49M661 330v75M680 330v75"
      />
      <path
        className={styles.hull}
        d="M414 347C417 366 426 380 446 385C520 395 610 401 700 406C726 407 742 402 752 382C757 398 752 414 744 426C730 434 712 433 696 431C600 424 510 414 440 401C421 393 412 372 414 347Z"
      />
      <path
        className={styles.trim}
        d="M417 357C421 375 431 385 448 388C520 398 610 405 700 410C725 411 741 406 751 391"
      />
      <g>
        <path
          className={styles.tree}
          d="M724 350L732 368H728L737 384H732L742 408H706L716 384H711L720 368H716Z"
        />
        {baubles.map(([cx, cy, colour]) => (
          <circle
            key={`${cx}-${cy}`}
            className={lightClass(colour)}
            cx={cx}
            cy={cy}
            r="1.7"
          />
        ))}
        <path
          className={styles.topper}
          d="M724 341l2.2 5.4 5.8.4-4.5 3.7 1.5 5.7-5-3.2-5 3.2 1.5-5.7-4.5-3.7 5.8-.4Z"
        />
      </g>
      <path
        className={styles.wire}
        d="M447 344Q452 318 482 318Q576 314 668 319Q698 326 698 385M691 338Q706 352 724 343"
      />
      {lights.map(([cx, cy], i) => (
        <circle
          key={`${cx}-${cy}`}
          className={lightClass(i % 3)}
          cx={cx}
          cy={cy}
          r="2"
        />
      ))}
    </>
  );
}

/** Class names for a fairy light: three colours, twinkling out of step. */
function lightClass(colour: number) {
  return cx(styles.light, styles[`light${colour}`]);
}
