/* Small UI pieces, hand written equivalents of the React components in the
   reference: sliding number, scroll island, tabs, magnetic, tilt (Motion Primitives, Watermelon UI, MIT). */
import { $, $$, clamp, glideTo, unit } from "./util";

const hoverable = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/** "0.00" with digits that roll. `set` takes 0..1. */
export function odometer(host: HTMLElement) {
  const root = document.createElement("span");
  root.className = "slide-num odo";
  const digit = () => {
    const d = document.createElement("span");
    d.className = "digit";
    const col = document.createElement("span");
    for (let n = 0; n < 10; n++) col.appendChild(Object.assign(document.createElement("b"), { textContent: String(n) }));
    d.appendChild(col);
    root.appendChild(d);
    return col;
  };
  const whole = digit();
  root.appendChild(Object.assign(document.createElement("span"), { className: "dot", textContent: "." }));
  const tenths = digit();
  const hundredths = digit();
  host.textContent = "";
  host.appendChild(root);
  return (value: number) => {
    const v = Math.round(unit(value) * 100);
    [Math.floor(v / 100), Math.floor((v % 100) / 10), v % 10].forEach((n, i) => {
      [whole, tenths, hundredths][i].style.transform = `translateY(-${n * 10}%)`;
    });
  };
}

const TOPICS = [["top", "Hello"], ["about", "About"], ["method", "0 to 1"], ["work", "Products"], ["more", "More work"], ["writing", "Research"], ["toolkit", "Skills"], ["journey", "Journey"], ["faq", "Questions"], ["contact", "Contact"]];

export function scrollIsland() {
  const host = $("#island");
  host.innerHTML = `<div class="island-slot"><div class="island"><div class="island-inner">
    <button type="button" class="island-top" aria-expanded="false">
      <span class="island-ring"></span><span class="island-title">Hello</span><span class="sr">, page sections</span>
      <span class="island-num" aria-hidden="true"></span>
      <span class="island-chev"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></span>
    </button>
    <ul class="island-list">${TOPICS.map(([id, title]) => `<li><a href="#${id}">${title}</a></li>`).join("")}</ul>
  </div></div></div>`;
  const slot = $(".island-slot", host), island = $(".island", host), inner = $(".island-inner", host);
  const button = $<HTMLButtonElement>(".island-top", host);
  const ring = $(".island-ring", host), title = $(".island-title", host);
  const set = odometer($(".island-num", host));
  const links = $$<HTMLAnchorElement>(".island-list a", host);

  let open = false;
  const toggle = (next: boolean) => {
    open = next;
    island.classList.toggle("open", open);
    island.style.height = open ? `${inner.offsetHeight}px` : "40px";
    button.setAttribute("aria-expanded", String(open));
  };
  button.addEventListener("click", () => toggle(!open));
  links.forEach((a) => a.addEventListener("click", () => toggle(false)));
  slot.addEventListener("focusout", (e) => { if (!slot.contains(e.relatedTarget as Node)) toggle(false); });
  document.addEventListener("pointerdown", (e) => { if (open && !slot.contains(e.target as Node)) toggle(false); });
  document.addEventListener("keydown", (e) => { if (open && e.key === "Escape") { toggle(false); button.focus(); } });

  let queued = false;
  const update = () => {
    queued = false;
    const p = unit(window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight));
    let current = TOPICS[0];
    for (const topic of TOPICS) {
      const el = document.getElementById(topic[0]);
      if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) current = topic;
    }
    title.textContent = current[1];
    // underline the matching header link; the dial, project grid and questions sit with their neighbours
    const near = ({ more: "work" } as Record<string, string>)[current[0]] ?? current[0];
    document.querySelectorAll(".nav nav a:not(.hi)").forEach((a) => a.toggleAttribute("aria-current", a.getAttribute("href") === "#" + near));
    links.forEach((a) => {
      if (a.getAttribute("href") === `#${current[0]}`) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    ring.style.background = `conic-gradient(var(--coral) ${p * 360}deg, color-mix(in srgb, currentColor 22%, transparent) 0)`;
    set(p);
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  update();
}

export function tabs(host: HTMLElement, items: [string, string][], onPick: (id: string) => void) {
  const bar = document.createElement("div");
  bar.className = "tabs";
  bar.innerHTML = `<span class="tab-pill" aria-hidden="true"></span>` +
    items.map(([id, label]) => `<button type="button" class="tab" data-id="${id}"><span class="tab-label">${label}</span></button>`).join("");
  host.appendChild(bar);
  const pill = $(".tab-pill", bar), buttons = $$<HTMLButtonElement>(".tab", bar);
  let active = items[0][0];
  const place = () => {
    const b = buttons.find((x) => x.dataset.id === active)!;
    pill.style.width = `${b.offsetWidth}px`;
    pill.style.transform = `translateX(${b.offsetLeft}px)`;
  };
  const select = (id: string) => {
    active = id;
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.id === id)));
    place();
  };
  buttons.forEach((b) => b.addEventListener("click", () => { select(b.dataset.id!); onPick(b.dataset.id!); }));
  new ResizeObserver(place).observe(bar);
  select(active);
  return select;
}

/** drive a set of values towards targets with a damped spring */
function spring(size: number, apply: (v: number[]) => void, stiffness: number, damping: number) {
  const value = new Array(size).fill(0), speed = new Array(size).fill(0), goal = new Array(size).fill(0);
  let running = false, last = 0;
  const step = (now: number) => {
    const dt = clamp((now - last) / 1000, 0, 0.032);
    last = now;
    let moving = false;
    for (let i = 0; i < size; i++) {
      speed[i] += (stiffness * (goal[i] - value[i]) - damping * speed[i]) * dt;
      value[i] += speed[i] * dt;
      if (Math.abs(goal[i] - value[i]) > 0.001 || Math.abs(speed[i]) > 0.001) moving = true;
      else value[i] = goal[i];
    }
    apply(value);
    running = moving;
    if (moving) requestAnimationFrame(step);
  };
  return (...next: number[]) => {
    next.forEach((n, i) => (goal[i] = n));
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(step); }
  };
}

export function magnetic(intensity = 0.25, range = 120) {
  if (!hoverable()) return;
  $$("[data-magnetic]").forEach((el) => {
    el.classList.add("mag");
    const move = spring(2, ([x, y]) => { el.style.transform = `translate(${x}px, ${y}px)`; }, 150, 14);
    el.addEventListener("mousemove", (e) => {
      const m = new DOMMatrix(getComputedStyle(el).transform);
      const box = el.getBoundingClientRect();
      const dx = e.clientX - (box.left - m.m41 + box.width / 2);
      const dy = e.clientY - (box.top - m.m42 + box.height / 2);
      const pull = intensity * clamp(1 - Math.hypot(dx, dy) / range, 0, 1);
      move(dx * pull, dy * pull);
    });
    el.addEventListener("mouseleave", () => move(0, 0));
  });
}

export function tilt(factor = 14) {
  if (!hoverable()) return;
  $$("[data-tilt]").forEach((el) => {
    const target = el.firstElementChild as HTMLElement;
    const move = spring(2, ([x, y]) => {
      target.style.transform = `perspective(1000px) rotateX(${-y * factor * 2}deg) rotateY(${x * factor * 2}deg)`;
    }, 220, 18);
    el.addEventListener("mousemove", (e) => {
      const box = el.getBoundingClientRect();
      move((e.clientX - box.left) / box.width - 0.5, (e.clientY - box.top) / box.height - 0.5);
    });
    el.addEventListener("mouseleave", () => move(0, 0));
  });
}

export function spotlight() {
  $$(".panel, .card-spot, .qa > div").forEach((card) => {
    card.classList.add("spot");
    card.addEventListener("pointermove", (e) => {
      const box = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - box.left}px`);
      card.style.setProperty("--my", `${e.clientY - box.top}px`);
    });
  });
}

/** in-page links glide instead of jumping, whatever the browser prefers */
export function glideLinks(special: (target: HTMLElement) => boolean) {
  document.addEventListener("click", (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a || a.classList.contains("skip") || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const target = document.getElementById(a.getAttribute("href")!.slice(1));
    if (!target) return;
    e.preventDefault();
    history.pushState(null, "", a.getAttribute("href"));
    if (special(target)) return;
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    glideTo(target.getBoundingClientRect().top + window.scrollY - margin);
  });
}
