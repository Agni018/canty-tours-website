import styles from "./CoconutPalms.module.css";

const round = (n: number) => Math.round(n * 10) / 10;

/**
 * One frond: a rib that arches out and droops at the tip, with leaflets swept towards the tip.
 * `lift` is how high it arches; `drop` is where the tip ends up below (or above) the crown.
 */
function frond(reach: number, lift: number, drop: number): string {
  const bend = [reach * 0.52, -lift];
  let d = `M0 0Q${round(bend[0])} ${round(bend[1])} ${reach} ${drop}`;
  for (let t = 0.12; t < 0.99; t += 0.045) {
    const x = 2 * (1 - t) * t * bend[0] + t * t * reach;
    const y = 2 * (1 - t) * t * bend[1] + t * t * drop;
    const along = Math.atan2(
      (1 - t) * bend[1] + t * (drop - bend[1]),
      (1 - t) * bend[0] + t * (reach - bend[0]),
    );
    const length = 30 * Math.sin(Math.PI * (0.2 + t * 0.68));
    // Upper leaflets stand off the rib a little; lower ones hang under their own weight.
    for (const [side, hang] of [
      [-0.5, 0.1],
      [0.72, 0.5],
    ]) {
      const dx = Math.cos(along + side * Math.sign(reach)) * length;
      const dy = Math.sin(along + side * Math.sign(reach)) * length;
      d += `M${round(x)} ${round(y)}l${round(dx)} ${round(dy + hang * length)}`;
    }
  }
  return d;
}

/** A crown of fronds about 100 units across each way, centred on 0,0. Uneven, as they grow. */
const crown = [
  [-104, 46, 34],
  [-92, 78, -14],
  [-62, 92, -62],
  [-78, 14, 74],
  [-40, 0, 88],
  [22, 78, -92],
  [70, 90, -48],
  [100, 66, 4],
  [98, 30, 52],
  [60, 4, 84],
]
  .map(([reach, lift, drop]) => frond(reach, lift, drop))
  .join("");

/** x and y of the crown, scale (negative mirrors it), x of the foot, y of the foot. */
const distant = [
  [318, 262, 0.4, 312, 345],
  [372, 244, -0.46, 382, 340],
  [452, 222, 0.52, 446, 350],
  [252, 274, -0.34, 258, 335],
  [196, 242, 0.44, 186, 340],
];
const near = [
  [574, 214, -0.66, 592, 400],
  [668, 168, 0.8, 644, 400],
  [776, 190, -0.84, 798, 420],
  [894, 122, 1.12, 862, 440],
  [118, 196, 0.8, 98, 400],
  [22, 128, -1.05, 6, 420],
];

function Palm({ at: [x, y, scale, footX, footY] }: { at: number[] }) {
  const lean = (x + footX) / 2 + (x - footX) * 0.6;
  return (
    <>
      <path
        strokeWidth={Math.abs(scale) * 6}
        d={`M${footX} ${footY}Q${round(lean)} ${(y + footY) / 2} ${x} ${y}`}
      />
      <use
        href="#festive-palm"
        transform={`translate(${x} ${y}) scale(${scale} ${Math.abs(scale)})`}
      />
    </>
  );
}

/**
 * The palm-lined banks of the hero photo as silhouettes, in the photo's 960 × 540 coordinates:
 * a paler far row, the near rows, and the palm that leans over the water on the left.
 */
export function CoconutPalms() {
  return (
    <>
      <defs>
        <path id="festive-palm" d={crown} />
      </defs>
      <g className={styles.distant}>
        {distant.map((palm) => (
          <Palm key={palm[0]} at={palm} />
        ))}
        <path
          className={styles.bank}
          d="M0 330C60 316 120 326 190 322S300 330 340 324S440 316 500 322S700 310 960 318V400H700C600 384 480 366 380 350H225C160 366 80 420 0 470Z"
        />
      </g>
      <g className={styles.near}>
        {near.map((palm) => (
          <Palm key={palm[0]} at={palm} />
        ))}
        <path
          strokeWidth="7"
          d="M34 318C120 280 200 220 234 140C254 92 266 50 274 22"
        />
        <use
          href="#festive-palm"
          transform="translate(274 20) scale(1.2 1.2)"
        />
        <path
          className={styles.bank}
          d="M0 312C50 318 100 326 128 342C160 352 188 346 206 352C176 372 140 392 124 424C104 462 84 500 96 540H0ZM500 372C560 352 640 366 720 356S880 340 960 330V462C900 452 820 446 756 432C660 400 560 388 500 372Z"
        />
      </g>
    </>
  );
}
