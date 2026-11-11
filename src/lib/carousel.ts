// Index maths for a scroll-snap carousel, kept out of the component so it can be tested
// without a browser: Carousel measures the track and these decide which slide to go to.

/** The slide nearest a scroll position, given each slide's offset from the track's start. */
export function nearestSlide(scrollLeft: number, offsets: number[]): number {
  let nearest = 0;
  for (let i = 1; i < offsets.length; i++)
    if (
      Math.abs(offsets[i] - scrollLeft) <
      Math.abs(offsets[nearest] - scrollLeft)
    )
      nearest = i;
  return nearest;
}

/**
 * Where to go when stepping `by` slides from the one showing. Whether to wrap is decided by
 * the track's own ends, not by the first and last slide: several slides are in view at once,
 * so the last few all share the final scroll position and "past the end" can only mean that
 * the track has run out.
 */
export function stepSlide(
  index: number,
  count: number,
  by: number,
  atStart: boolean,
  atEnd: boolean,
): number {
  if (count < 1) return 0;
  if (by > 0 && atEnd) return 0;
  if (by < 0 && atStart) return count - 1;
  return Math.min(Math.max(index + by, 0), count - 1);
}

/** True when a step from `from` to `to` wraps around, so it should jump instead of glide. */
export function wraps(from: number, to: number, by: number): boolean {
  return by > 0 ? to < from : to > from;
}
