/** One firework: when it bursts (ms after midnight), where (0–1 of the screen) and how big. */
type Burst = {
  at: number;
  x: number;
  y: number;
  /** Radius as a share of the screen's shorter side. */
  size: number;
  /** Index into the colours given to drawFireworks. */
  colour: number;
  /** Bursts as a five-pointed star, like the paper lanterns. */
  star?: boolean;
};

export const bursts: Burst[] = [
  { at: 0, x: 0.5, y: 0.27, size: 0.42, colour: 0, star: true },
  { at: 260, x: 0.17, y: 0.24, size: 0.26, colour: 1 },
  { at: 430, x: 0.84, y: 0.2, size: 0.3, colour: 2 },
  { at: 760, x: 0.33, y: 0.14, size: 0.24, colour: 2 },
  { at: 900, x: 0.69, y: 0.33, size: 0.24, colour: 1 },
  { at: 1180, x: 0.09, y: 0.36, size: 0.24, colour: 0 },
  { at: 1330, x: 0.92, y: 0.38, size: 0.24, colour: 0, star: true },
  { at: 1500, x: 0.56, y: 0.13, size: 0.3, colour: 1 },
  { at: 1700, x: 0.24, y: 0.3, size: 0.3, colour: 0 },
];

/** How long a burst takes to fade, and how long its rocket climbs beforehand (ms). */
export const BURST_LIFE = 1500;
export const CLIMB = 520;
const SPARKS = 120;

/** A repeatable "random" number from 0 to 1, so every frame agrees on where things are. */
export function noise(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Distance from the centre to the edge of a five-pointed star, 0–1, in a given direction. */
export function starRadius(angle: number): number {
  const point = (Math.PI * 2) / 5;
  const fromTip = Math.abs(
    ((((angle + Math.PI / 2) % point) + point * 1.5) % point) - point / 2,
  );
  const inner = 0.42;
  // Straight edge between a tip (radius 1) and the notch beside it (radius `inner`).
  const half = point / 2;
  return (
    (inner * Math.sin(half)) /
    (Math.sin(fromTip) * (1 - inner * Math.cos(half)) +
      inner * Math.sin(half) * Math.cos(fromTip))
  );
}

/** Where a spark is, relative to the centre of its burst, `age` (0–1) through its life. */
export function sparkAt(
  burst: Burst,
  spark: number,
  seed: number,
  age: number,
) {
  const angle = (spark / SPARKS) * Math.PI * 2 - Math.PI / 2;
  // Stars are drawn as three nested outlines; round bursts fill the whole disc.
  const reach = burst.star
    ? starRadius(angle) * [1, 0.72, 0.44][spark % 3]
    : Math.sqrt(0.08 + 0.92 * noise(seed * 100 + spark));
  // Flung out fast, slowed by the air, then pulled down.
  const spread = reach * (1 - Math.pow(1 - age, 4));
  return {
    x: Math.cos(angle) * spread,
    y: Math.sin(angle) * spread + 0.32 * age * age,
  };
}

type Sky = {
  width: number;
  height: number;
  /** Height of the far shore in pixels: what is above it is mirrored in the water below. */
  shore: number;
  colours: string[];
  /** Colour of the bright head on each spark. */
  spark: string;
};

/** Draws the fireworks as they are `time` ms after midnight, with their reflections. */
export function drawFireworks(
  ctx: CanvasRenderingContext2D,
  { width, height, shore, colours, spark }: Sky,
  time: number,
) {
  const unit = Math.min(width, height);
  const mirror = (y: number) => shore + (shore - y) * 0.6;
  ctx.lineCap = "round";
  ctx.globalCompositeOperation = "lighter";

  bursts.forEach((burst, seed) => {
    const since = time - burst.at;
    if (since < -CLIMB || since > BURST_LIFE) return;
    const colour = colours[burst.colour % colours.length];
    const cx = burst.x * width;
    const cy = burst.y * height;
    ctx.strokeStyle = colour;

    if (since < 0) {
      const climbed = 1 - Math.pow(-since / CLIMB, 2);
      const tail = 1 - Math.pow(Math.min(1, -since / CLIMB + 0.14), 2);
      ctx.globalAlpha = 0.7;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, shore + (cy - shore) * tail);
      ctx.lineTo(cx, shore + (cy - shore) * climbed);
      ctx.stroke();
      return;
    }

    const age = since / BURST_LIFE;
    const radius = burst.size * unit;
    const fade = Math.pow(1 - age, 1.4);

    // The flash lights the sky, and more faintly the water.
    const flash = Math.pow(1 - Math.min(1, age * 1.6), 2);
    if (flash > 0) {
      for (const [y, strength] of [
        [cy, 0.34],
        [mirror(cy), 0.16],
      ]) {
        const glow = ctx.createRadialGradient(cx, y, 0, cx, y, radius * 1.5);
        glow.addColorStop(0, colour);
        glow.addColorStop(1, "transparent");
        ctx.globalAlpha = flash * strength;
        ctx.fillStyle = glow;
        ctx.fillRect(
          cx - radius * 1.5,
          y - radius * 1.5,
          radius * 3,
          radius * 3,
        );
      }
    }

    for (let i = 0; i < SPARKS; i++) {
      const head = sparkAt(burst, i, seed, age);
      const tail = sparkAt(burst, i, seed, Math.max(0, age * 0.86 - 0.05));
      const twinkle =
        age > 0.45 ? 0.45 + 0.55 * noise(i + Math.floor(time / 60)) : 1;
      const x1 = cx + tail.x * radius;
      const y1 = cy + tail.y * radius;
      const x2 = cx + head.x * radius;
      const y2 = cy + head.y * radius;
      ctx.lineWidth = 2.4 * (1 - age * 0.6);
      ctx.globalAlpha = fade * twinkle;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      // A bright head on every spark.
      ctx.fillStyle = spark;
      ctx.beginPath();
      ctx.arc(x2, y2, 1.7 * (1 - age * 0.5), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = fade * twinkle * 0.3;
      ctx.beginPath();
      ctx.moveTo(x1, mirror(y1));
      ctx.lineTo(x2, mirror(y2));
      ctx.stroke();
    }
  });
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
}

/** Draws the night's stars, each twinkling at its own pace. */
export function drawStars(
  ctx: CanvasRenderingContext2D,
  { width, shore }: Sky,
  time: number,
  colour: string,
) {
  ctx.fillStyle = colour;
  for (let i = 0; i < 150; i++) {
    const size = 0.5 + noise(i + 0.3) ** 3 * 1.4;
    ctx.globalAlpha =
      0.3 + 0.55 * Math.abs(Math.sin(time / (900 + 1400 * noise(i)) + i));
    ctx.beginPath();
    ctx.arc(
      noise(i + 0.1) * width,
      noise(i + 0.2) * shore,
      size,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
