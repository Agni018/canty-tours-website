/** Id of the intro's <dialog>, used by its inline script and by Hero.module.css. */
export const FESTIVE_INTRO_ID = "festive-intro";

/** Milliseconds into the intro when the year turns over and the fireworks start. */
export const MIDNIGHT = 4300;

/** Milliseconds the whole intro runs before it dissolves into the home page. */
export const INTRO_LENGTH = 7600;

/**
 * The new year being welcomed on a date in the festive season (10 December to 6 January), or
 * null for the rest of the year. Uses the visitor's own clock.
 *
 * Self-contained on purpose: festiveScript() copies its source into the page.
 */
export function festiveYear(now: Date): number | null {
  const month = now.getMonth() + 1;
  const day = now.getDate();
  if (month === 12 && day >= 10) return now.getFullYear() + 1;
  if (month === 1 && day <= 6) return now.getFullYear();
  return null;
}

/**
 * Opens the intro before the page is first painted, so the home page never flashes up ahead of
 * it, and closes it when it has played. It shows once per browser tab and stays away from
 * visitors who prefer reduced motion or who followed a link to a section (#plan). Adding
 * ?festive to the address plays it every time, in any month, for previewing.
 *
 * Self-contained on purpose, like festiveYear.
 */
function openIntro(id: string, year: number | null, thisYear: number) {
  const dialog = document.getElementById(id) as HTMLDialogElement | null;
  if (!dialog?.showModal) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!/[?&]festive\b/.test(location.search)) {
    if (year === null || location.hash) return;
    try {
      if (sessionStorage.getItem(id)) return;
      sessionStorage.setItem(id, "seen");
    } catch {
      // Storage is blocked: play it.
    }
  }
  // The page was built earlier, perhaps in another year, so the digits are filled in here.
  const next = String(year ?? thisYear + 1);
  const last = String(Number(next) - 1);
  dialog.querySelectorAll("[data-digit]").forEach((digit, i) => {
    digit.children[0].textContent = last[i];
    digit.children[1].textContent = next[i];
    digit.toggleAttribute("data-turns", last[i] !== next[i]);
  });
  // The scene's own animation is the clock: the intro is over when it ends.
  dialog.addEventListener("animationend", (event) => {
    if ((event.target as Element).hasAttribute("data-clock")) dialog.close();
  });
  dialog.showModal();
  dialog.focus();
}

/** The code above as an inline script. */
export function festiveScript(): string {
  return `(${openIntro})(${JSON.stringify(FESTIVE_INTRO_ID)},(${festiveYear})(new Date()),new Date().getFullYear())`;
}
