/* Scroll scenes and page wiring. Effects run unconditionally: there is no
   prefers-reduced-motion check anywhere, on purpose. */
import { animate, onScroll, splitText, stagger, svg } from "animejs";
import { demos } from "./demos";
import { startField } from "./field";
import { $, $$, clamp, glideTo, lerp, stopGlide, unit } from "./util";
import { glideLinks, magnetic, odometer, scrollIsland, spotlight, tabs, tilt } from "./widgets";

const root = document.documentElement;
const nav = $("#nav"), sections = $$("main > section");
const hero = $("#top"), heroPin = $("#heroPin"), heroIn = $("#heroIn"), zero = $("#zero");
const portal = $("#portal"), portalText = $("#portalText");
const dial = $("#method"), dialNum = $("#dialNum"), steps = $$("#steps li");
const work = $("#work"), track = $("#track"), reelFill = $("#reelFill"), panels = $$(".panel");
const marks = $$(".letter mark");
// direct children only: each entry has its own list of tags inside
const journey = $$("#jlist > li"), jYear = $("#jYear"), lanes = $("#jlanes");
const folds = $("#folds"), foldsGrid = $(".folds-grid", folds), checks = $$("#checks li");

// walk-forward illustration
for (let row = 0; row < 6; row++) {
  const fold = document.createElement("div");
  fold.className = "fold";
  const train = 5 + row * 2;
  for (let col = 0; col < 18; col++) {
    const cell = document.createElement("i");
    cell.className = col < train ? "tr" : col === train ? "gp" : col <= train + 2 ? "te" : "";
    fold.appendChild(cell);
  }
  foldsGrid.appendChild(fold);
}
const foldRows = $$(".fold", foldsGrid);

const on = { hero: false, dial: false, reel: false };
function scene(name: keyof typeof on, value: boolean) {
  on[name] = value;
  root.classList.toggle(`${name}-on`, value);
}

let vw = root.clientWidth, vh = window.innerHeight;
let portalBox = { cx: 0, cy: 0, rx: 0, ry: 0, W: 0, H: 0 };
let travel = 0, reelX = 0, panelBoxes: { l: number; w: number }[] = [];
let sy = window.scrollY, step = -1, queued = false;

root.classList.add("motion");

const dialSet = odometer(dialNum);
const pickStep = (i: number) => {
  const top = dial.getBoundingClientRect().top + window.scrollY;
  glideTo(top + ((dial.offsetHeight - vh) * 0.94 * (i + 0.5)) / steps.length);
};
// tab labels borrow each step's icon and heading from the markup
const stepTabs = tabs($("#dialTabs"), steps.map((li, i) => [String(i), `${$(".step-ico", li).innerHTML}<span>${$("h3", li).textContent}</span>`]), (id) => {
  if (on.dial) pickStep(Number(id));
});

/** decide which pinned scenes fit this viewport and measure them */
function layout() {
  vw = root.clientWidth;
  vh = window.innerHeight;

  heroIn.style.transform = "";
  scene("hero", vh >= 460);
  if (on.hero && heroIn.offsetHeight > vh - 76) scene("hero", false);
  if (on.hero) {
    let x = 0, y = 0;
    for (let el: HTMLElement | null = zero; el && el !== heroPin; el = el.offsetParent as HTMLElement | null) {
      x += el.offsetLeft;
      y += el.offsetTop;
    }
    const style = getComputedStyle(zero), w = zero.offsetWidth, h = zero.offsetHeight;
    portalBox = {
      cx: x + w / 2,
      cy: y + h / 2,
      rx: w / 2 - parseFloat(style.borderLeftWidth),
      ry: h / 2 - parseFloat(style.borderTopWidth),
      W: heroPin.offsetWidth,
      H: heroPin.offsetHeight,
    };
    heroIn.style.transformOrigin = `${portalBox.cx - heroIn.offsetLeft}px ${portalBox.cy - heroIn.offsetTop}px`;
  } else portal.style.visibility = "";

  scene("dial", vh >= 520);

  track.style.transform = "";
  work.style.height = "";
  panels.forEach((p) => {
    (p.firstElementChild as HTMLElement).style.transform = "";
    (p.lastElementChild as HTMLElement).style.transform = "";
  });
  scene("reel", vw > 900 && vh >= 560);
  const spills = (p: HTMLElement) =>
    [p.firstElementChild, p.lastElementChild].some((c) => (c as HTMLElement).offsetHeight > p.clientHeight - 40);
  if (on.reel && panels.some(spills)) scene("reel", false);
  if (on.reel) {
    travel = Math.max(0, track.scrollWidth - vw);
    work.style.height = `${travel + vh}px`;
    panelBoxes = panels.map((p) => ({ l: p.offsetLeft, w: p.offsetWidth }));
    reelX = -unit(-work.getBoundingClientRect().top / Math.max(1, travel)) * travel;
  }
}

const easePortal = (t: number) => t * t * (1.6 - 0.6 * t);

function render() {
  queued = false;
  let again = false;
  const y = window.scrollY;
  const progress = unit(y / Math.max(1, root.scrollHeight - vh));
  // eased copy of the scroll position, so pinned scenes glide even with stepped wheel scrolling
  sy += (y - sy) * 0.2;
  if (Math.abs(y - sy) < 0.5) sy = y;
  else again = true;

  let theme = "navy";
  for (const s of sections) if (s.getBoundingClientRect().top <= 34) theme = s.dataset.theme!;

  let hideNav = false;
  if (on.hero) {
    const end = hero.offsetHeight;
    const p = unit(sy / Math.max(1, end - vh));
    const e = easePortal(unit(p / 0.8));
    if (p > 0.004 && sy < end) {
      const b = portalBox;
      const clip = `ellipse(${lerp(b.rx, b.W * 0.78, e).toFixed(1)}px ${lerp(b.ry, b.H * 0.78, e).toFixed(1)}px at ${lerp(b.cx, b.W / 2, e).toFixed(1)}px ${lerp(b.cy, b.H / 2, e).toFixed(1)}px)`;
      portal.style.visibility = "visible";
      portal.style.clipPath = clip;
      const t = unit((p - 0.42) / 0.3);
      portalText.style.opacity = String(t);
      portalText.style.transform = `scale(${lerp(0.82, 1, t)})`;
      heroIn.style.transform = `scale(${(1 + e * 0.45).toFixed(4)})`;
      if (e > 0.9 && y < end) theme = "sand";
      hideNav = e > 0.03 && e < 0.9;
    } else if (sy < end) {
      portal.style.visibility = "hidden";
      heroIn.style.transform = "";
    }
  }
  nav.dataset.theme = theme;
  nav.classList.toggle("away", hideNav);

  if (on.dial) {
    const box = dial.getBoundingClientRect();
    const lag = y - sy;
    const v = unit((-box.top - lag) / Math.max(1, box.height - vh) / 0.94);
    dialNum.style.fontWeight = (200 + 700 * v).toFixed(0);
    dialSet(v);
    const next = Math.min(steps.length - 1, Math.floor(v * steps.length));
    if (next !== step) {
      step = next;
      stepTabs(String(step));
      steps.forEach((li, i) => {
        li.classList.toggle("on", i === step);
        li.classList.toggle("past", i < step);
      });
    }
  }

  if (on.reel) {
    const box = work.getBoundingClientRect();
    const p = unit(-box.top / Math.max(1, travel));
    const goal = -p * travel;
    reelX += (goal - reelX) * 0.2;
    if (Math.abs(goal - reelX) < 0.4) reelX = goal;
    else again = true;
    if (box.top < vh && box.bottom > 0) {
      track.style.transform = `translate3d(${reelX.toFixed(2)}px,0,0)`;
      reelFill.style.transform = `scaleX(${p})`;
      panels.forEach((panel, i) => {
        const off = (panelBoxes[i].l + reelX + panelBoxes[i].w / 2 - vw / 2) / vw;
        if (Math.abs(off) > 1.4) return;
        const k = clamp(off, -1, 1);
        (panel.lastElementChild as HTMLElement).style.transform = `translate3d(${(k * 90).toFixed(1)}px,0,0) rotate(${(k * 3).toFixed(2)}deg)`;
        (panel.firstElementChild!.firstElementChild as HTMLElement).style.fontWeight = (500 - Math.min(1, Math.abs(k) * 1.4) * 300).toFixed(0);
      });
    }
  }

  marks.forEach((m) => m.style.setProperty("--m", unit((vh * 0.86 - m.getBoundingClientRect().top) / (vh * 0.26)).toFixed(3)));

  // folds and checks fill on their own, so neither waits for the other to arrive
  const foldDone = unit((vh * 0.98 - folds.getBoundingClientRect().top) / (vh * 0.34));
  const checkDone = unit((vh * 0.98 - checks[0].parentElement!.getBoundingClientRect().top) / (vh * 0.24));
  foldRows.forEach((row, i) => row.classList.toggle("lit", foldDone > i / 6 + 0.02));
  checks.forEach((li, i) => li.classList.toggle("ok", checkDone > (i + 1) / 7));

  let year = 0;
  journey.forEach((li, i) => { if (li.getBoundingClientRect().top < vh * 0.56) year = i; });
  if (progress > 0.999) year = journey.length - 1;
  jYear.textContent = journey[year].dataset.year!;
  jYear.style.fontWeight = (200 + (700 * year) / (journey.length - 1)).toFixed(0);
  journey.forEach((li, i) => li.classList.toggle("seen", i <= year));
  if (lanes.getBoundingClientRect().top < vh * 0.88) lanes.classList.add("in");

  if (again) queue();
}

function queue() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(render);
  }
}

function refresh() {
  layout();
  sy = window.scrollY;
  render();
}

/* ---------- text and line animations tied to scroll ---------- */
const observers: ReturnType<typeof onScroll>[] = [];
const watch = (options: Parameters<typeof onScroll>[0]) => {
  const o = onScroll(options);
  observers.push(o);
  return o;
};

function textMotion() {
  const chars = $$(".giant .t").flatMap((el) => splitText(el, { chars: true }).chars);
  animate(chars, { translateY: ["0.42em", "0em"], rotate: [8, 0], duration: 800, delay: stagger(22), ease: "out(4)" });

  const headings = $$(".more h2, .writing h2, .toolkit h2, .journey h2, .faq h2, .contact h2");
  const sizes = headings.map((h) => ({ height: h.offsetHeight, weight: Number(getComputedStyle(h).fontWeight) }));
  headings.forEach((h, i) => {
    h.style.minHeight = `${sizes[i].height}px`;
    animate(h, { fontWeight: [200, sizes[i].weight], ease: "linear", autoplay: watch({ target: h, enter: "bottom top", leave: "center top", sync: 0.2 }) });
  });
  animate("#rail", { scaleY: [0, 1], ease: "linear", autoplay: watch({ target: ".jtrack", enter: "center top", leave: "center bottom", sync: 0.15 }) });
  animate(svg.createDrawable("#one .one-line"), { draw: ["0 0", "0 1"], ease: "linear", autoplay: watch({ target: "#contact", enter: "bottom top", leave: "40% top", sync: true }) });
  animate("#one .one-fill", { opacity: [0, 1], ease: "linear", autoplay: watch({ target: "#contact", enter: "55% top", leave: "20% top", sync: 0.15 }) });
}

/* ---------- horizontal reel ---------- */
function toPanel(panel: HTMLElement, smooth: boolean) {
  const box = panelBoxes[panels.indexOf(panel)];
  const x = clamp(box.l - (vw - box.w) / 2, 0, travel);
  const top = work.getBoundingClientRect().top + window.scrollY + x;
  if (smooth) return glideTo(top);
  window.scrollTo({ top, behavior: "instant" });
  reelX = -x;
  queue();
}

track.addEventListener("focusin", (e) => {
  if (!on.reel) return;
  const el = e.target as HTMLElement;
  const panel = el.closest<HTMLElement>(".panel");
  if (!panel) {
    if (reelX < -40) window.scrollTo({ top: work.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
    return;
  }
  const box = el.getBoundingClientRect();
  if (box.left < 8 || box.right > vw - 8 || box.top < 60 || box.bottom > vh) toPanel(panel, false);
});
heroIn.addEventListener("focusin", () => {
  if (on.hero && window.scrollY > vh * 0.15) window.scrollTo({ top: 0, behavior: "instant" });
});

/* ---------- project grid ---------- */
const projects = $$("#projects > li"), showMore = $<HTMLButtonElement>("#showMore"), projCount = $("#projCount");
let filter = "all", expanded = false;
const pageSize = () => (window.innerWidth <= 560 ? 4 : 6);

function showProjects(announce: boolean) {
  let shown = 0, total = 0;
  const fresh: HTMLElement[] = [];
  projects.forEach((li) => {
    const match = filter === "all" || li.dataset.cat === filter;
    if (match) total++;
    const visible = match && (filter !== "all" || expanded || total <= pageSize());
    if (visible) {
      shown++;
      if (li.hidden) fresh.push(li);
    }
    li.hidden = !visible;
  });
  showMore.hidden = filter !== "all" || total <= pageSize();
  showMore.textContent = expanded ? "Show fewer" : `Show all ${total}`;
  showMore.setAttribute("aria-expanded", String(expanded));
  if (!announce) return;
  projCount.textContent = `Showing ${shown} of ${total} projects`;
  if (fresh.length) animate(fresh, { opacity: [0, 1], translateY: [24, 0], duration: 420, delay: stagger(40), ease: "out(3)" });
  refresh();
  observers.forEach((o) => o.refresh());
}
showMore.addEventListener("click", () => {
  const before = showMore.getBoundingClientRect().top;
  expanded = !expanded;
  showProjects(true);
  if (!expanded) window.scrollBy({ top: showMore.getBoundingClientRect().top - before, behavior: "instant" });
});
tabs($("#filter"), [["all", "All"], ["web", "Websites"], ["ai", "AI"], ["zero", "0 to 1"], ["soft", "Software"]], (id) => {
  filter = id;
  expanded = false;
  showProjects(true);
});
["(max-width: 560px)"].forEach((q) => window.matchMedia(q).addEventListener("change", () => showProjects(false)));
showProjects(false);

/* ---------- start ---------- */
scrollIsland();
demos();
magnetic();
tilt();
spotlight();
glideLinks((target) => {
  if (!on.reel || !target.classList.contains("panel")) return false;
  toPanel(target, true);
  return true;
});
["wheel", "touchstart", "keydown", "pointerdown"].forEach((n) => window.addEventListener(n, stopGlide, { passive: true }));

window.addEventListener("scroll", queue, { passive: true });
let timer = 0, lastW = root.clientWidth, lastH = window.innerHeight;
window.addEventListener("resize", () => {
  clearTimeout(timer);
  timer = window.setTimeout(() => {
    // mobile address bars resize the viewport while scrolling; don't relayout for that
    if (root.clientWidth === lastW && Math.abs(window.innerHeight - lastH) < 120) return queue();
    lastW = root.clientWidth;
    lastH = window.innerHeight;
    refresh();
  }, 140);
});

refresh();
document.fonts.ready.then(() => new Promise((next) => { textMotion(); setTimeout(next); })).then(() => {
  refresh();
  // in its own task, so the page can answer input while the particles are prepared
  setTimeout(startField, 200);
  // pinned scenes change the page height, so a linked section has to be found again
  const linked = location.hash ? document.getElementById(location.hash.slice(1)) : null;
  if (linked && on.reel && linked.classList.contains("panel")) toPanel(linked, false);
  else linked?.scrollIntoView({ behavior: "instant" });
});
$(".giant").addEventListener("animationend", refresh);
