export const $ = <T extends Element = HTMLElement>(sel: string, ctx: ParentNode = document) =>
  ctx.querySelector<T>(sel)!;

export const $$ = <T extends Element = HTMLElement>(sel: string, ctx: ParentNode = document) =>
  Array.from(ctx.querySelectorAll<T>(sel));

export const clamp = (v: number, min: number, max: number) => (v < min ? min : v > max ? max : v);
export const unit = (v: number) => clamp(v, 0, 1);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Scroll with our own rAF easing. Native smooth scrolling is switched off by some
 *  OS and browser settings, so it can't be relied on here. */
let run = 0;
export function glideTo(top: number) {
  const id = ++run;
  const from = window.scrollY;
  const to = clamp(top, 0, document.documentElement.scrollHeight - window.innerHeight);
  const ms = clamp(Math.abs(to - from) * 0.35, 350, 1100);
  const t0 = performance.now();
  const step = (now: number) => {
    if (id !== run) return;
    const p = unit((now - t0) / ms);
    const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    window.scrollTo({ top: lerp(from, to, e), behavior: "instant" });
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export const stopGlide = () => void run++;
