import "../styles/base.css";
import "../styles/home.css";
import { BRAND, telHref, fmtPhone } from "../config";
import { mountLayout, waLink } from "../lib/layout";
import { getBikes } from "../lib/data";
import { card, wireWish } from "../lib/card";
import { esc } from "../lib/format";

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const main = document.getElementById("main")!;
main.innerHTML = `
<section class="film" aria-label="${esc(BRAND.name)} intro film">
  <div class="film-stage">
    <canvas class="film-canvas" aria-hidden="true"></canvas>
    <div class="film-grain" aria-hidden="true"></div>
    <div class="film-cap cap-intro" data-cap="intro">
      <img src="${BRAND.logoLarge}" alt="${esc(BRAND.logoAlt)}" width="170" height="170" fetchpriority="high">
      <h1>${esc(BRAND.name)}</h1>
      <p>${esc(BRAND.tagline)}</p>
    </div>
    <div class="film-cap cap-mid" data-cap="a"><h2>Bikes at an <span class="accent">affordable</span> price.</h2><p>Excellent condition, every time.</p></div>
    <div class="film-cap cap-mid" data-cap="b"><h2>Especially for <span class="accent">elite</span> bikes.</h2><p>KTM · Yamaha · Royal Enfield · Bajaj</p></div>
    <div class="film-cap cap-mid" data-cap="c"><h2>${esc(BRAND.heroLine)}</h2><p>${esc(BRAND.trustLine)}</p></div>
    <div class="film-cap cap-end" data-cap="end">
      <h2>Find your next ride.</h2>
      <div class="cap-ctas">
        <a class="btn btn-primary" href="buy.html">Buy</a>
        <a class="btn btn-chrome" href="sell.html">Sell</a>
        <a class="btn btn-ghost" href="service.html">Service</a>
      </div>
      <div class="cap-call">${BRAND.phones.map((p) => `<a href="${telHref(p)}">📞 ${fmtPhone(p)}</a>`).join("")}</div>
    </div>
    <div class="scroll-hint" aria-hidden="true"><span>Scroll</span><i></i></div>
    <div class="film-progress" aria-hidden="true"></div>
  </div>
</section>
<section class="section"><div class="wrap">
  <span class="eyebrow">What do you need?</span>
  <div class="quick">
    <a href="buy.html"><span class="ico">🏍️</span><b>Buy a bike</b><span>Browse our pre-owned stock</span></a>
    <a href="sell.html"><span class="ico">🔁</span><b>Sell your bike</b><span>Tell us about it, we'll call back</span></a>
    <a href="service.html"><span class="ico">🛠️</span><b>Service</b><span>Book a service slot</span></a>
    <a href="finance.html"><span class="ico">₹</span><b>Finance</b><span>Ask about down payment & EMI</span></a>
  </div>
</div></section>
<section class="section" style="padding-top:0"><div class="wrap">
  <div class="section-head"><div><span class="eyebrow">In the showroom</span><h2>Latest bikes</h2></div><a class="btn btn-ghost" href="buy.html">See all bikes</a></div>
  <p class="note">Sample listings based on bikes we've posted recently. Call to check what's available today.</p>
  <div class="grid" id="featured" style="margin-top:16px"></div>
</div></section>
<section class="section" style="padding-top:0"><div class="wrap">
  <span class="eyebrow">Brands we deal in</span>
  <div class="brands">${["KTM", "Yamaha", "Royal Enfield", "Bajaj", "Kawasaki"].map((b) => `<a href="buy.html?brand=${encodeURIComponent(b)}">${b}</a>`).join("")}</div>
</div></section>
<section class="section" style="padding-top:0"><div class="wrap">
  <span class="eyebrow">How it works</span><h2>Simple, in person</h2>
  <ol class="steps">
    <li><h3>Pick a bike</h3><p class="muted">Browse here or on our Instagram, then call or WhatsApp us.</p></li>
    <li><h3>See it, ride it</h3><p class="muted">Book a time to visit the showroom and check the bike yourself.</p></li>
    <li><h3>Ride home</h3><p class="muted">Ask us about down payment and paperwork options.</p></li>
  </ol>
</div></section>
<section class="section" style="padding-top:0"><div class="wrap visit">
  <div class="panel">
    <span class="eyebrow">Visit us</span><h2>${esc(BRAND.showrooms[0].name)}</h2>
    <p class="muted">${esc(BRAND.showrooms[0].address)}${BRAND.showrooms[0].addressConfirmed ? "" : " <small>(to be confirmed)</small>"}</p>
    <div class="phones">${BRAND.phones.map((p) => `<a class="btn btn-primary btn-sm" href="${telHref(p)}">Call ${fmtPhone(p)}</a>`).join("")}<a class="btn btn-wa btn-sm" href="${waLink()}" target="_blank" rel="noopener">WhatsApp</a></div>
  </div>
  <div class="ig-band"><div><span class="eyebrow">33K+ riders follow us</span><h3 style="font-size:1.5rem;margin:0">New bikes drop on Instagram first</h3></div><a class="btn btn-chrome" href="${BRAND.instagram}" target="_blank" rel="noopener">@chozhanadu_bikes_trichy</a></div>
</div></section>`;
mountLayout({ overlay: true, active: "" });
wireWish();
getBikes().then(({ bikes }) => {
  document.getElementById("featured")!.innerHTML = bikes.slice(0, 6).map((b, i) => card(b, i < 1)).join("");
});

/* ---------- cinematic film ---------- */
type Safe = { x0: number; x1: number; y0: number; y1: number };
type Manifest = { count: number; p: { w: number; h: number }; l: { w: number; h: number }; safe?: { p: Safe; l: Safe }; formats?: string[] };
/** Region of each frame (0..1) that always contains the whole bike; drawing never crops it. */
let safe: { p: Safe; l: Safe } = { p: { x0: 0.15, x1: 0.85, y0: 0.46, y1: 0.88 }, l: { x0: 0.22, x1: 0.78, y0: 0.3, y1: 0.96 } };
const canvas = document.querySelector<HTMLCanvasElement>(".film-canvas")!;
const ctx = canvas.getContext("2d", { alpha: false })!;
type Frame = HTMLImageElement | ImageBitmap;
const frames: (Frame | null)[] = [];
const fw = (f: Frame) => ("naturalWidth" in f ? f.naturalWidth : f.width);
const fh = (f: Frame) => ("naturalHeight" in f ? f.naturalHeight : f.height);
let frameW = 720; // source frame width for the current orientation
let gen = 0; // bumps when orientation changes so stale loads are ignored
let kind: "p" | "l" = innerWidth / innerHeight < 1 ? "p" : "l";
let count = 75;
let current = 0;
let drawn = -1;

let lastCss = "";
function size() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  // backing store: never bigger than the frame pixels it shows (saves fill-rate on phones), max 2x
  const frameH = kind === "p" ? frameW * (16 / 9) : frameW * (9 / 16);
  const coverCss = Math.max(w / frameW, h / frameH); // css px per frame px
  const dpr = Math.max(1, Math.min(devicePixelRatio || 1, 2, 1 / coverCss));
  const key = `${w}x${h}@${dpr.toFixed(2)}`;
  if (key === lastCss) return; // mobile URL-bar show/hide: no realloc, no flicker
  lastCss = key;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.imageSmoothingQuality = "high";
  drawn = -1;
  draw(current);
}
function nearest(i: number) {
  for (let d = 0; d < count; d++) {
    const a = frames[i - d], b = frames[i + d];
    if (a) return a;
    if (b) return b;
  }
  return null;
}
function draw(i: number) {
  const img = nearest(i);
  if (!img) return;
  if (drawn === i && img === frames[i]) return;
  const cw = canvas.width, ch = canvas.height, iw = fw(img), ih = fh(img);
  const sf = safe[kind];
  // cover the screen, but shrink if that would crop the bike's safe box (very tall / very wide screens)
  const s = Math.min(Math.max(cw / iw, ch / ih), cw / ((sf.x1 - sf.x0) * iw), ch / ((sf.y1 - sf.y0) * ih));
  const w = iw * s, h = ih * s;
  const clampOff = (o: number, view: number, a: number, b: number) => {
    // keep [a,b] (safe box edges, px from image origin) inside [0, view]
    if (o + a < 0) o = -a;
    if (o + b > view) o = view - b;
    return o;
  };
  const ox = clampOff((cw - w) / 2, cw, sf.x0 * w, sf.x1 * w);
  const oy = clampOff((ch - h) / 2, ch, sf.y0 * h, sf.y1 * h);
  if (w < cw || h < ch) { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, cw, ch); }
  ctx.drawImage(img, ox, oy, w, h);
  const k = cw / (canvas.clientWidth || cw);
  canvas.dataset.safe = [ox + sf.x0 * w, oy + sf.y0 * h, ox + sf.x1 * w, oy + sf.y1 * h].map((v) => Math.round(v / k)).join(",");
  drawn = frames[i] ? i : -1;
  canvas.dataset.frame = String(i);
}
const avifOk: Promise<boolean> = new Promise((res) => {
  const im = new Image();
  im.onload = () => res(im.width > 0); im.onerror = () => res(false);
  im.src = "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A=";
});
// ImageBitmaps are decoded once, off the main thread, and draw without jank; very low-memory phones
// fall back to <img>.decode() so the browser can still evict decoded pixels under pressure.
const devMem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
const canBitmap = typeof createImageBitmap === "function" && (devMem === undefined || devMem >= 4);
async function loadFrames() {
  const my = ++gen;
  const m: Manifest = await fetch("film/manifest.json").then((r) => r.json()).catch(() => ({ count: 75 }) as Manifest);
  count = m.count;
  if (m.safe) safe = m.safe;
  if (m[kind]?.w) { frameW = m[kind].w; lastCss = ""; size(); }
  const ext = (m.formats ?? ["webp"]).includes("avif") && (await avifOk) ? "avif" : "webp";
  canvas.dataset.fmt = ext;
  const src = (i: number) => `film/${kind}/${String(i).padStart(3, "0")}.${ext}`;
  // fetch + decode off the main thread (ImageBitmap) so scrubbing never waits on a decode
  const load = async (i: number) => {
    try {
      let f: Frame;
      if (canBitmap) {
        const blob = await fetch(src(i)).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob(); });
        f = await createImageBitmap(blob);
      } else {
        const im = new Image(); im.decoding = "async"; im.src = src(i); await im.decode(); f = im;
      }
      if (my !== gen) { if ("close" in f) f.close(); return; }
      frames[i] = f;
      if (Math.abs(i - current) < 3 || drawn === -1) draw(current);
    } catch { /* keep the nearest loaded frame */ }
  };
  await load(0);
  draw(0);
  // keyframes first (every 6th), then fill in — scrubbing works early on slow networks
  const order = [...Array(count).keys()].filter((i) => i % 6 === 0 && i).concat([...Array(count).keys()].filter((i) => i % 6 !== 0));
  let next = 0;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  const workers = conn?.saveData || /2g/.test(conn?.effectiveType ?? "") ? 2 : 4;
  const worker = async () => { while (next < order.length && my === gen) await load(order[next++]); };
  await Promise.all(Array.from({ length: workers }, worker));
}

const caps = {
  intro: document.querySelector<HTMLElement>('[data-cap="intro"]')!,
  a: document.querySelector<HTMLElement>('[data-cap="a"]')!,
  b: document.querySelector<HTMLElement>('[data-cap="b"]')!,
  c: document.querySelector<HTMLElement>('[data-cap="c"]')!,
  end: document.querySelector<HTMLElement>('[data-cap="end"]')!,
};
const hint = document.querySelector<HTMLElement>(".scroll-hint")!;
const bar = document.querySelector<HTMLElement>(".film-progress")!;
// window [in, out] for each caption in film progress 0..1
const windows: [HTMLElement, number, number][] = [
  [caps.a, 0.2, 0.4],
  [caps.b, 0.43, 0.62],
  [caps.c, 0.64, 0.8],
];
function capAt(p: number) {
  const fade = 0.05;
  caps.intro.style.opacity = String(Math.max(0, 1 - p / 0.14));
  caps.intro.style.transform = `translateY(${-p * 300}px)`;
  for (const [el, a, b] of windows) {
    const o = Math.min(1, Math.max(0, Math.min((p - a) / fade, (b - p) / fade)));
    el.style.opacity = String(o);
    el.style.transform = `translateY(${(1 - o) * 24}px)`;
  }
  const e = Math.min(1, Math.max(0, (p - 0.86) / 0.08));
  caps.end.style.opacity = String(e);
  caps.end.style.transform = `translateY(${(1 - e) * 30}px)`;
  caps.end.classList.toggle("live", e > 0.5);
  hint.style.opacity = p > 0.03 ? "0" : "1";
  bar.style.transform = `scaleX(${p})`;
}

async function initMotion() {
  const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("lenis")]);
  gsap.registerPlugin(ScrollTrigger);
  const touch = matchMedia("(pointer: coarse)").matches;
  const lenis = new Lenis({ lerp: touch ? 0.12 : 0.09, smoothWheel: true, syncTouch: false });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  let target = 0, f = 0;
  const ease = touch ? 0.22 : 0.16; // per-frame catch-up (≈ scrub smoothing)
  gsap.ticker.add(() => {
    const d = target - f;
    if (Math.abs(d) < 0.01) return;
    f += d * ease;
    const i = Math.round(f);
    if (i !== current) { current = i; draw(i); }
  });
  ScrollTrigger.create({
    trigger: ".film",
    start: "top top",
    end: "bottom bottom",
    onUpdate: (st) => {
      target = st.progress * (count - 1);
      capAt(st.progress);
    },
  });
  // once the film starts scrolling away, give the header a solid backdrop so nothing slides under it
  const header = document.querySelector<HTMLElement>(".site-header");
  ScrollTrigger.create({
    trigger: ".film",
    start: "bottom bottom-=2",
    onEnter: () => { header?.classList.add("is-solid"); document.body.classList.add("film-done"); },
    onLeaveBack: () => { header?.classList.remove("is-solid"); document.body.classList.remove("film-done"); },
  });
}

size();
addEventListener("resize", () => {
  const k = innerWidth / innerHeight < 1 ? "p" : "l";
  if (k !== kind) {
    kind = k;
    frames.forEach((fr) => fr && "close" in fr && fr.close());
    frames.length = 0; drawn = -1; lastCss = "";
    loadFrames();
  }
  size();
});
if (reduced) {
  document.documentElement.classList.add("reduced");
  document.body.classList.add("film-done");
  loadFrames().then(() => { current = count - 1; draw(current); });
  capAt(1);
  caps.intro.style.opacity = "0";
} else {
  loadFrames();
  capAt(0);
  initMotion();
}
