"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { nearestSlide, stepSlide, wraps } from "@/lib/carousel";
import { cx } from "@/lib/utils";
import styles from "./Carousel.module.css";

type CarouselProps = {
  /** Names the carousel for screen readers, e.g. "Kerala places". */
  label: string;
  /** What one slide is called in the controls: "Next place", "3 of 26 places". */
  noun: string;
  /** How long a slide stays put before the next one slides in. 0 turns auto-play off. */
  autoplayMs?: number;
  className?: string;
  /** The slides. Each should contain something focusable, so Tab can reach it. */
  children: ReactNode;
};

const reducedMotion = () =>
  typeof matchMedia === "function" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

const slides = (el: HTMLElement) => Array.from(el.children) as HTMLElement[];

/** Each slide's distance from the start of the track, in scroll units. */
function offsets(el: HTMLElement): number[] {
  const kids = slides(el);
  const first = kids[0]?.offsetLeft ?? 0;
  return kids.map((kid) => kid.offsetLeft - first);
}

/**
 * A row of slides that scrolls sideways: arrows to step through it, and an auto-play that
 * moves one slide at a time, pausing long enough on each to read it.
 *
 * It is a scroll-snap container rather than a transformed track, so a swipe, a trackpad and
 * Tab all move it the way the browser already does, and every slide stays in the page
 * whether or not it is in view. Auto-play holds while the mouse is over the row, while
 * keyboard focus is inside it, while the tab is in the background and while the row is
 * off-screen; it never starts when the visitor has asked for reduced motion; and the pause
 * button stops it until they say otherwise.
 */
export function Carousel({
  label,
  noun,
  autoplayMs = 0,
  className,
  children,
}: CarouselProps) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(0);
  /** The visitor's choice: the pause button. */
  const [playing, setPlaying] = useState(true);
  /** They are reading the row: the mouse is over it. */
  const [hovered, setHovered] = useState(false);
  /** They are stepping through it from the keyboard: focus is inside it. */
  const [focused, setFocused] = useState(false);
  /** The row is in front of them: on screen, in the tab they are looking at. */
  const [inView, setInView] = useState(false);

  /** Moves `by` slides, wrapping round at either end of the track. */
  const go = useCallback((by: number) => {
    const el = track.current;
    if (!el) return;
    const places = offsets(el);
    if (places.length < 2) return;
    const from = nearestSlide(el.scrollLeft, places);
    const to = stepSlide(
      from,
      places.length,
      by,
      el.scrollLeft <= 1,
      el.scrollLeft >= el.scrollWidth - el.clientWidth - 1,
    );
    el.scrollTo({
      left: places[to],
      // Gliding back across every slide at once is a blur, so a wrap cuts straight there.
      // "instant", not "auto": auto would follow the track's CSS and glide anyway.
      behavior: reducedMotion() || wraps(from, to, by) ? "instant" : "smooth",
    });
  }, []);

  // Follow the track: how many slides there are, and which one it has settled on, however
  // it was moved — arrow, swipe, Tab or auto-play.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setCount(el.children.length);
        setIndex(nearestSlide(el.scrollLeft, offsets(el)));
      });
    };
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    const added = new MutationObserver(measure);
    added.observe(el, { childList: true });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", measure);
      resize.disconnect();
      added.disconnect();
    };
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let onScreen = false;
    const update = () => setInView(onScreen && !document.hidden);
    const watch = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        update();
      },
      { threshold: 0.4 },
    );
    watch.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      watch.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    if (!autoplayMs || !playing || hovered || focused || !inView || count < 2)
      return;
    if (reducedMotion()) return;
    const timer = setInterval(() => go(1), autoplayMs);
    return () => clearInterval(timer);
  }, [autoplayMs, playing, hovered, focused, inView, count, go]);

  const moving = autoplayMs > 0 && playing;

  return (
    <div
      className={cx(styles.carousel, className)}
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      // Touch has no hovering out again, so only a mouse holds the row still.
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
      // Only keyboard focus holds it: a click on an arrow leaves focus there too, but that
      // visitor is held by hovering, and the row should move on once they move away.
      onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
    >
      <div className={styles.track} ref={track}>
        {children}
      </div>
      <div className={styles.controls}>
        <p className={styles.count}>
          {/* While it moves on its own, announcing every slide would talk over everything
              else; once the visitor is stepping through it themselves, the number is the
              only feedback they get. */}
          <span aria-live={moving ? "off" : "polite"}>
            {Math.min(index + 1, count)} of {count}
          </span>{" "}
          {noun}
        </p>
        <Button
          variant="outline"
          className={styles.round}
          aria-label={`Previous ${noun}`}
          onClick={() => go(-1)}
        >
          <Icon name="chevronLeft" />
        </Button>
        {autoplayMs > 0 && (
          <Button
            variant="outline"
            className={styles.round}
            aria-label={
              playing ? `Stop the ${noun} moving` : `Let the ${noun} move again`
            }
            aria-pressed={!playing}
            onClick={() => setPlaying((on) => !on)}
          >
            <Icon name={playing ? "pause" : "play"} />
          </Button>
        )}
        <Button
          variant="outline"
          className={styles.round}
          aria-label={`Next ${noun}`}
          onClick={() => go(1)}
        >
          <Icon name="chevronRight" />
        </Button>
      </div>
    </div>
  );
}
