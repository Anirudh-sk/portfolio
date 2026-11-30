/* Particle field: one cloud of points behind the page that reshapes for every
   chapter, from a 0 to a 1, and parts around the pointer. Recoloured per
   background so it reads on obsidian, sand and coral alike. */
import { $, $$, clamp } from "./util";

const VS = `
attribute vec2 a; attribute vec2 b; attribute vec3 s;
uniform float uMix, uTime, uDpr; uniform vec2 uRes, uMouse;
uniform vec2 uLight[3];
varying float vA; varying vec3 vCol;
void main(){
  float m = clamp((uMix - s.y*.35)/.65, 0., 1.); m = m*m*(3.-2.*m);
  vec2 p = mix(a, b, m);
  float burst = sin(m*3.14159265);
  vec2 sw = vec2(sin(s.z*47. + uTime*(.4+s.x*.6)), cos(s.y*39. + uTime*(.35+s.z*.5)));
  p += sw*(2.2 + burst*110.*s.x);
  vec2 d = p - uMouse; float dist = length(d); float f = smoothstep(150., 0., dist);
  p += d/max(dist,1.)*f*62.;
  vec2 c = p/uRes*2. - 1.; gl_Position = vec4(c.x, -c.y, 0., 1.);
  float tw = .75 + .25*sin(uTime*1.7 + s.z*60.);
  gl_PointSize = (1.3 + s.x*s.x*2.9 + f*2.8)*uDpr;
  float light = 0.;
  for (int i = 0; i < 3; i++) light = max(light, step(uLight[i].x, p.y)*step(p.y, uLight[i].y));
  vec3 onDark = mix(vec3(.894,.812,.643), vec3(.961,.922,.835), smoothstep(.1,.9,s.z));
  if (s.z > .9) onDark = vec3(1., .369, .306);
  vec3 onLight = mix(vec3(.067,.114,.235), vec3(.110,.173,.333), s.z);
  vCol = mix(onDark, onLight, light);
  vA = ((.35 + .65*s.x)*tw + f*.6) * mix(1., .7, light);
}`;

const FS = `
precision mediump float; uniform float uAlpha; varying float vA; varying vec3 vCol;
void main(){
  float d = length(gl_PointCoord - .5); if (d > .5) discard;
  float k = min(1., smoothstep(.5, .08, d)*vA*uAlpha);
  gl_FragColor = vec4(vCol*k, k);
}`;

/** seeded random so shapes stay the same between resizes */
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.28318 * r());

export function startField() {
  const canvas = $<HTMLCanvasElement>("#field");
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return;

  const sections = $$("main > section");
  const lightSections = sections.filter((s) => s.dataset.theme !== "navy").slice(0, 3);
  const loc: Record<string, number> = {};
  const buf: Record<string, WebGLBuffer> = {};
  const uni: Record<string, WebGLUniformLocation | null> = {};

  function init() {
    const prog = gl!.createProgram()!;
    for (const [type, source] of [[gl!.VERTEX_SHADER, VS], [gl!.FRAGMENT_SHADER, FS]] as const) {
      const sh = gl!.createShader(type)!;
      gl!.shaderSource(sh, source);
      gl!.compileShader(sh);
      if (!gl!.getShaderParameter(sh, gl!.COMPILE_STATUS)) {
        console.warn(gl!.getShaderInfoLog(sh));
        return false;
      }
      gl!.attachShader(prog, sh);
    }
    gl!.linkProgram(prog);
    if (!gl!.getProgramParameter(prog, gl!.LINK_STATUS)) return false;
    gl!.useProgram(prog);
    for (const n of ["a", "b", "s"]) {
      loc[n] = gl!.getAttribLocation(prog, n);
      buf[n] = gl!.createBuffer()!;
      gl!.enableVertexAttribArray(loc[n]);
    }
    for (const n of ["uMix", "uTime", "uDpr", "uRes", "uMouse", "uAlpha", "uLight"]) uni[n] = gl!.getUniformLocation(prog, n);
    gl!.enable(gl!.BLEND);
    gl!.blendFunc(gl!.ONE, gl!.ONE_MINUS_SRC_ALPHA);
    return true;
  }
  if (!init()) return;

  let count = 0, W = 0, H = 0, dpr = 1;
  let shapes: Record<string, Float32Array> = {};
  let bound: Record<string, string | null> = { a: null, b: null };
  let tops: number[] = [];

  /** sample points from whatever `paint` draws on an offscreen canvas */
  function sample(o: Float32Array, r: () => number, paint: (ctx: CanvasRenderingContext2D) => void, halo: number) {
    const c = document.createElement("canvas");
    const cw = (c.width = Math.ceil(W));
    const ch = (c.height = Math.ceil(H));
    const ctx = c.getContext("2d", { willReadFrequently: true })!;
    ctx.fillStyle = "#fff";
    paint(ctx);
    const data = ctx.getImageData(0, 0, cw, ch).data;
    const solid = (x: number, y: number) => data[(y * cw + x) * 4 + 3] > 128;
    const inside: number[] = [], edge: number[] = [], step = 2;
    for (let y = step; y < ch - step; y += step)
      for (let x = step; x < cw - step; x += step) {
        if (!solid(x, y)) continue;
        inside.push(x, y);
        if (!solid(x - step, y) || !solid(x + step, y) || !solid(x, y - step) || !solid(x, y + step)) edge.push(x, y);
      }
    for (let i = 0; i < count; i++) {
      const u = r();
      if (u < 0.09 || !inside.length) {
        o.set([r() * W, r() * H], i * 2);
        continue;
      }
      const onEdge = u < 0.56 && edge.length > 0;
      const src = onEdge ? edge : inside;
      const k = (((r() * src.length) / 2) | 0) * 2;
      const spread = onEdge && halo ? gauss(r) * halo : (r() - 0.5) * 3;
      const spreadY = onEdge && halo ? gauss(r) * halo : (r() - 0.5) * 3;
      o.set([src[k] + spread, src[k + 1] + spreadY], i * 2);
    }
  }

  function make(name: string) {
    const r = rng(name.length * 977 + name.charCodeAt(0) * 31);
    const o = new Float32Array(count * 2);
    const narrow = W < 900;
    const put = (i: number, x: number, y: number) => o.set([x, y], i * 2);
    const stray = (i: number) => put(i, r() * W, r() * H);

    if (name === "zero") {
      const cx = narrow ? W * 0.5 : W * 0.79;
      const cy = narrow ? H * 0.5 : H * 0.52;
      const ry = narrow ? Math.min(H * 0.34, W * 0.6) : Math.min(H * 0.39, W * 0.25);
      const rx = ry * 0.66;
      sample(o, r, (ctx) => {
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.ellipse(cx, cy, rx * 0.54, ry * 0.68, 0, 0, Math.PI * 2);
        ctx.fill("evenodd");
      }, 0);
    } else if (name === "one") {
      // gather around the drawn "1" in the contact section, where it sits at the very bottom
      const svg = $<SVGSVGElement>("#one");
      const box = svg.getBoundingClientRect();
      const left = box.left;
      const top = box.top + window.scrollY - (document.documentElement.scrollHeight - H);
      const k = Math.min(box.width / 232, box.height / 412);
      const outline = new Path2D("M92 0H160V346H212V400H34V346H90V86L18 128V62Z");
      sample(o, r, (ctx) => {
        ctx.translate(left + (box.width - 232 * k) / 2 + 6 * k, top + (box.height - 412 * k) / 2 + 6 * k);
        ctx.scale(k, k);
        ctx.fill(outline);
      }, 16);
    } else if (name === "lens") {
      const lx = W * 0.82, ly = H * 0.5, R = Math.min(W, H) * 0.46;
      for (let i = 0; i < count; i++) {
        if (r() < 0.12) { stray(i); continue; }
        const ring = (r() * r() * 6) | 0;
        const rad = R * (0.14 + ring * 0.17) + gauss(r) * 2.5;
        const a = r() * 6.28318;
        put(i, lx + Math.cos(a) * rad, ly + Math.sin(a) * rad);
      }
    } else if (name === "wave") {
      for (let i = 0; i < count; i++) {
        const l = (r() * 7) | 0;
        const x = (r() * 1.1 - 0.05) * W;
        put(i, x, H * (0.16 + l * 0.115) + Math.sin((x / W) * 7 + l * 0.9) * H * 0.075 + Math.sin((x / W) * 17 + l * 2) * H * 0.018 + gauss(r) * 2);
      }
    } else if (name === "network") {
      const g = rng(11), cols = narrow ? 3 : 6, rows = 4;
      const nodes: number[][] = [];
      for (let ry = 0; ry < rows; ry++)
        for (let rx = 0; rx < cols; rx++) nodes.push([W * ((rx + 0.5 + (g() - 0.5) * 0.8) / cols), H * ((ry + 0.5 + (g() - 0.5) * 0.8) / rows)]);
      const edges: [number, number][] = [];
      nodes.forEach((n, idx) => {
        nodes
          .map((q, qi) => [Math.hypot(q[0] - n[0], q[1] - n[1]), qi])
          .sort((p, q) => p[0] - q[0])
          .slice(1, 4)
          .forEach((p) => edges.push([idx, p[1]]));
      });
      for (let i = 0; i < count; i++) {
        const u = r();
        if (u < 0.42) {
          const j = (r() * nodes.length) | 0;
          const sp = 3 + (j % 4) * 4;
          put(i, nodes[j][0] + gauss(r) * sp, nodes[j][1] + gauss(r) * sp);
        } else if (u < 0.93) {
          const [from, to] = edges[(r() * edges.length) | 0];
          const t = r();
          put(i, nodes[from][0] + (nodes[to][0] - nodes[from][0]) * t + gauss(r), nodes[from][1] + (nodes[to][1] - nodes[from][1]) * t + gauss(r));
        } else stray(i);
      }
    } else if (name === "chart") {
      const g = rng(29), S = 90;
      const walks = Array.from({ length: 5 }, (_, w) => {
        let v = H * (0.55 + w * 0.05);
        return Array.from({ length: S + 1 }, () => (v = clamp(v + (g() - 0.52) * H * 0.045, H * 0.12, H * 0.9)));
      });
      for (let i = 0; i < count; i++) {
        if (r() < 0.08) { stray(i); continue; }
        const walk = walks[(r() * walks.length) | 0];
        const pos = r() * S, q = pos | 0;
        put(i, (pos / S) * W, walk[q] + (walk[Math.min(S, q + 1)] - walk[q]) * (pos - q) + gauss(r) * 1.6);
      }
    } else {
      for (let i = 0; i < count; i++) put(i, (r() * 1.2 - 0.1) * W, (r() * 1.2 - 0.1) * H);
    }
    return o;
  }

  function upload(key: "a" | "b", name: string) {
    if (bound[key] === name) return;
    gl!.bindBuffer(gl!.ARRAY_BUFFER, buf[key]);
    gl!.bufferData(gl!.ARRAY_BUFFER, (shapes[name] ||= make(name)), gl!.DYNAMIC_DRAW);
    gl!.vertexAttribPointer(loc[key], 2, gl!.FLOAT, false, 0, 0);
    bound[key] = name;
  }

  function measure() {
    tops = sections.map((s) => s.getBoundingClientRect().top + window.scrollY);
    shapes = {};
    bound = { a: null, b: null };
  }

  function resize(force = false) {
    const w = document.documentElement.clientWidth, h = window.innerHeight;
    // mobile browser bars change height while scrolling: only react to real changes
    if (force || w !== W || Math.abs(h - H) >= 140) {
      W = w;
      H = h;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      gl!.viewport(0, 0, canvas.width, canvas.height);
      const next = W >= 1100 ? 17000 : W >= 700 ? 11000 : 6000;
      if (next !== count) {
        count = next;
        const seeds = new Float32Array(count * 3), r = rng(5);
        for (let i = 0; i < seeds.length; i++) seeds[i] = r();
        gl!.bindBuffer(gl!.ARRAY_BUFFER, buf.s);
        gl!.bufferData(gl!.ARRAY_BUFFER, seeds, gl!.STATIC_DRAW);
        gl!.vertexAttribPointer(loc.s, 3, gl!.FLOAT, false, 0, 0);
      }
    }
    measure();
  }

  const mouse = { x: -999, y: -999 };
  const light = new Float32Array(6);
  let eased = 0, intro = 0, clock = 0, last = performance.now(), lost = false;

  /** which chapter we are in, with a fraction while handing over to the next */
  function target() {
    const y = window.scrollY;
    if (y >= document.documentElement.scrollHeight - H - 2) return sections.length - 1;
    let i = 0;
    for (let k = 0; k < tops.length; k++) if (tops[k] - y <= H * 0.12) i = k;
    const t = i < tops.length - 1 ? clamp((H * 0.94 - (tops[i + 1] - y)) / (H * 0.82), 0, 1) : 0;
    return i + t;
  }
  const alphaOf = (i: number) => Number(sections[i].dataset.alpha) * (W < 900 ? 0.55 : 1);

  function frame(now: number) {
    requestAnimationFrame(frame);
    if (lost) return;
    // the first rAF timestamp can predate `last`, so never step backwards
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    clock += dt;
    const goal = target();
    eased += (goal - eased) * Math.min(1, dt * 7);
    if (Math.abs(goal - eased) < 0.001) eased = goal;
    intro = Math.min(1, intro + dt / 2.1);

    const i = Math.min(sections.length - 1, Math.floor(eased));
    const j = Math.min(sections.length - 1, i + 1);
    const m = eased - i;
    // on first load the cloud gathers out of noise into the 0
    const gathering = intro < 1 && eased < 0.02;
    if (!gathering) intro = 1;
    upload("a", gathering ? "noise" : sections[i].dataset.shape!);
    upload("b", gathering ? sections[i].dataset.shape! : sections[j].dataset.shape!);

    lightSections.forEach((s, k) => {
      const box = s.getBoundingClientRect();
      light[k * 2] = box.top;
      light[k * 2 + 1] = box.bottom;
    });

    gl!.uniform1f(uni.uMix, gathering ? intro : m);
    gl!.uniform1f(uni.uTime, clock);
    gl!.uniform1f(uni.uDpr, dpr);
    gl!.uniform2f(uni.uRes, W, H);
    gl!.uniform2f(uni.uMouse, mouse.x, mouse.y);
    gl!.uniform1f(uni.uAlpha, alphaOf(i) + (alphaOf(j) - alphaOf(i)) * m);
    gl!.uniform2fv(uni.uLight, light);
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.drawArrays(gl!.POINTS, 0, count);
  }

  const veil = $(".veil");
  window.addEventListener("pointermove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    veil.style.setProperty("--px", `${e.clientX}px`);
    veil.style.setProperty("--py", `${e.clientY}px`);
  }, { passive: true });
  const away = () => { mouse.x = mouse.y = -999; };
  document.documentElement.addEventListener("pointerleave", away);
  window.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") away(); });
  window.addEventListener("pointercancel", away);

  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); lost = true; });
  canvas.addEventListener("webglcontextrestored", () => { lost = false; count = 0; init(); resize(true); });

  let timer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(timer);
    timer = window.setTimeout(resize, 180);
  });
  // section heights change when the pinned scenes lay out or the project grid expands
  let height = 0;
  new ResizeObserver(() => {
    const h = document.body.offsetHeight;
    if (Math.abs(h - height) > 2) { height = h; measure(); }
  }).observe(document.body);

  resize(true);
  requestAnimationFrame(frame);
}
