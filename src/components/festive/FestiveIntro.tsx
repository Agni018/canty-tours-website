"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { InlineScript } from "@/components/ui/InlineScript";
import {
  FESTIVE_INTRO_ID,
  festiveScript,
  festiveYear,
  INTRO_LENGTH,
  MIDNIGHT,
} from "@/lib/festive";
import { drawFireworks, drawStars } from "@/lib/fireworks";
import { cx } from "@/lib/utils";
import { CoconutPalms } from "./CoconutPalms";
import styles from "./FestiveIntro.module.css";
import { Houseboat } from "./Houseboat";
import { StarLantern } from "./StarLantern";

const timing = {
  "--midnight": `${MIDNIGHT}ms`,
  "--length": `${INTRO_LENGTH}ms`,
} as CSSProperties;

/** Splits a line into letters that arrive one after another. */
function Letters({ text, from = 0 }: { text: string; from?: number }) {
  return (
    <span className={styles.word}>
      {[...text].map((letter, i) => (
        <span key={i} style={{ "--i": from + i } as CSSProperties}>
          {letter}
        </span>
      ))}
    </span>
  );
}

/**
 * Season's greetings played over the home page when a visitor arrives in December or early
 * January: a Kerala Christmas on the backwaters, midnight fireworks, then a dawn that dissolves
 * into the hero photo, which the scene is drawn to line up with.
 *
 * A native modal dialog, so the page behind is inert and Escape leaves. An inline script (see
 * src/lib/festive.ts) decides whether it plays, opens it before first paint and closes it, all
 * without React; React only adds the stars and fireworks.
 */
export function FestiveIntro() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const scene = sceneRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!dialog?.open || !scene || !canvas || !ctx) return;

    const tokens = getComputedStyle(dialog);
    const colour = (name: string) => tokens.getPropertyValue(name).trim();
    const colours = [
      colour("--marigold"),
      colour("--spark-saffron"),
      colour("--on-dark"),
    ];
    // The scene's CSS animation is the clock, so canvas and CSS can't drift apart.
    const clock = scene.getAnimations()[0];
    let frame = 0;

    const draw = () => {
      // Not displayed once the closing fade is over: stop drawing.
      if (!canvas.offsetWidth) return;
      const ratio = Math.min(devicePixelRatio, 2);
      const width = canvas.offsetWidth;
      const height = canvas.offsetHeight;
      if (canvas.width !== Math.round(width * ratio)) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      // The far shore is 64% of the way down the photo the scene is drawn over.
      const sky = {
        width,
        height,
        shore: height * 0.64,
        colours,
        spark: colour("--on-dark"),
      };
      const time = Number(clock?.currentTime ?? INTRO_LENGTH);
      drawStars(ctx, sky, time, colour("--on-dark"));
      drawFireworks(ctx, sky, time - MIDNIGHT);
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, []);

  // Placeholder digits: the script puts in the visitor's own year.
  const now = new Date();
  const next = String(festiveYear(now) ?? now.getFullYear() + 1);
  const last = String(Number(next) - 1);

  return (
    <>
      <dialog
        ref={dialogRef}
        id={FESTIVE_INTRO_ID}
        className={styles.intro}
        style={timing}
        tabIndex={-1}
        aria-label="Merry Christmas and a happy New Year from Canty Tours"
        suppressHydrationWarning
      >
        <div
          ref={sceneRef}
          className={styles.scene}
          data-clock
          aria-hidden="true"
        >
          <svg className={styles.stage} viewBox="0 0 960 540">
            <defs>
              <linearGradient id="festive-night" x2="0" y2="1">
                <stop className={styles.nightHigh} />
                <stop className={styles.nightMid} offset="0.45" />
                <stop className={styles.nightLow} offset="0.64" />
                <stop className={styles.waterFar} offset="0.645" />
                <stop className={styles.waterNear} offset="1" />
              </linearGradient>
              <linearGradient id="festive-dawn" x2="0" y2="1">
                <stop className={styles.dawnHigh} />
                <stop className={styles.dawnMid} offset="0.4" />
                <stop className={styles.dawnLow} offset="0.62" />
                <stop className={styles.dawnMid} offset="0.72" />
                <stop className={styles.dawnHigh} offset="1" />
              </linearGradient>
            </defs>
            <rect width="960" height="540" fill="url(#festive-night)" />
            <rect
              className={styles.dawn}
              width="960"
              height="540"
              fill="url(#festive-dawn)"
            />
          </svg>
          <canvas ref={canvasRef} className={styles.canvas} />
          <svg className={styles.stage} viewBox="0 0 960 540">
            <CoconutPalms />
            <g className={styles.boat}>
              <Houseboat />
            </g>
            <path
              className={styles.ripples}
              d="M180 432h70M300 462h110M150 498h90M440 478h120M620 470h90M360 516h150M600 506h140M780 492h90M250 398h50M330 420h44M820 524h80"
            />
          </svg>
        </div>

        <div className={styles.lanterns} aria-hidden="true">
          <StarLantern paper="saffron" className={styles.lantern1} />
          <StarLantern paper="cream" className={styles.lantern2} />
          <StarLantern paper="marigold" className={styles.lantern3} />
          <StarLantern paper="green" className={styles.lantern4} />
          <StarLantern paper="saffron" className={styles.lantern5} />
        </div>

        <div className={styles.words} aria-hidden="true">
          <p className={cx(styles.greeting, styles.christmas)}>
            <Letters text="Merry" /> <Letters text="Christmas" from={5} />
          </p>
          <div className={cx(styles.greeting, styles.newYear)}>
            <p className={styles.digits}>
              {[...next].map((digit, i) => (
                <span
                  key={i}
                  className={styles.digit}
                  data-digit
                  data-turns={last[i] !== digit ? "" : undefined}
                  suppressHydrationWarning
                >
                  <span suppressHydrationWarning>{last[i]}</span>
                  <span suppressHydrationWarning>{digit}</span>
                </span>
              ))}
            </p>
            <p className={styles.wish}>Happy New Year</p>
          </div>
        </div>

        <form method="dialog" className={styles.skip}>
          <Button type="submit" variant="ghost" small>
            Skip intro
          </Button>
        </form>
      </dialog>
      <InlineScript code={festiveScript()} />
    </>
  );
}
