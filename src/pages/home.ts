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
    <button class="scroll-hint" type="button" aria-label="Play the intro film"><span>Swipe up</span><i></i></button>
    <div class="film-progress" aria-hidden="true"></div>
  </div>
</section>
<section class="section after-film" id="after-film" tabindex="-1"><div class="wrap">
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

/* ---------- cinematic film: one gesture plays it all the way through ---------- */
type Safe = { x0: number; x1: number; y0: number; y1: number };
type Dim = { w: number; h: number };
type Manifest = { count: number; p: Dim; l: Dim; ph?: Dim; lh?: Dim; safe?: { p: Safe; l: Safe }; formats?: string[]; finale?: { p: Dim; l: Dim } };
/** Region of each frame (0..1) that always contains the whole bike; drawing never crops it. */
let safe: { p: Safe; l: Safe } = { p: { x0: 0.15, x1: 0.85, y0: 0.46, y1: 0.88 }, l: { x0: 0.22, x1: 0.78, y0: 0.3, y1: 0.96 } };
const canvas = document.querySelector<HTMLCanvasElement>(".film-canvas")!;
const ctx = canvas.getContext("2d", { alpha: false })!;
const film = document.querySelector<HTMLElement>(".film")!;
type Frame = HTMLImageElement | ImageBitmap;
const fw = (f: Frame) => ("naturalWidth" in f ? f.naturalWidth : f.width);
const fh = (f: Frame) => ("naturalHeight" in f ? f.naturalHeight : f.height);
let kind: "p" | "l" = innerWidth / innerHeight < 1 ? "p" : "l";
let count = 96;
let current = 0;
let curF = 0; // fractional film position last drawn (frames are blended for 60 fps motion)
let drawnKey = "";
let frameW = 720;
let baseW = 720; // resolution the canvas is sized for: the film frames, or the crisper finale still when it is used
let finale: Frame | null = null; // full-resolution still of the last frame, swapped in once the film lands

// ---- device tier: hi-res frames only where memory, cores and screen make them worthwhile ----
const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
const mem = nav.deviceMemory;
const lowNet = !!nav.connection?.saveData || /(^|-)2g|3g/.test(nav.connection?.effectiveType ?? "");
const screenPx = () => Math.min(innerWidth, innerHeight) * (devicePixelRatio || 1);
const wantHi = () => !lowNet && (mem === undefined || mem >= 6) && (navigator.hardwareConcurrency || 4) >= 6 && (kind === "p" ? screenPx() > 800 : innerWidth * (devicePixelRatio || 1) > 1500);
const canBitmap = typeof createImageBitmap === "function" && (mem === undefined || mem >= 4);
const wantFinaleHd = !lowNet && (mem === undefined || mem >= 3);

// ---- frame store: compressed blobs for every frame, a sliding window of decoded bitmaps ----
let blobs: (Blob | string | null)[] = [];
const decoded = new Map<number, Frame>();
const pending = new Set<number>();
let windowSize = 96; // decoded frames kept (hi tier keeps fewer so memory stays bounded)
let gen = 0;

let lastCss = "";
function size() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const frameH = kind === "p" ? baseW * (16 / 9) : baseW * (9 / 16);
  const coverCss = Math.max(w / baseW, h / frameH);
  const dpr = Math.max(1, Math.min(devicePixelRatio || 1, 3, 1 / coverCss));
  const key = `${w}x${h}@${dpr.toFixed(2)}`;
  if (key === lastCss) return; // mobile URL-bar show/hide: no realloc, no flicker
  lastCss = key;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.imageSmoothingQuality = "high";
  drawnKey = "";
  draw(curF);
}
function nearest(i: number): [Frame, number] | null {
  for (let d = 0; d < count; d++) {
    const a = decoded.get(i - d); if (a) return [a, i - d];
    const b = decoded.get(i + d); if (b) return [b, i + d];
  }
  return null;
}
/** The decoded frame closest to i; the last frame is the full-resolution finale still once that has loaded. */
function pick(i: number): [Frame, number] | null {
  const hit = nearest(i);
  return hit && hit[1] === count - 1 && finale ? [finale, hit[1]] : hit;
}
/** Draw film position f (fractional): the two neighbouring frames are blended, so motion is smooth at 60 fps. */
function draw(f: number) {
  curF = f;
  const a = Math.min(count - 1, Math.max(0, Math.floor(f))), m = f - a;
  const ha = pick(a);
  if (!ha) return;
  const hb = m > 0.04 && a < count - 1 ? pick(a + 1) : null;
  const blend = hb && hb[1] !== ha[1] ? m : 0;
  const key = `${ha[1]}:${blend ? hb![1] : -1}:${Math.round(blend * 32)}:${ha[0] === finale ? 1 : 0}`;
  if (key === drawnKey) return;
  const img = ha[0];
  const cw = canvas.width, ch = canvas.height, iw = fw(img), ih = fh(img);
  const sf = safe[kind];
  // cover the screen, but shrink if that would crop the bike's safe box (very tall / very wide screens)
  const s = Math.min(Math.max(cw / iw, ch / ih), cw / ((sf.x1 - sf.x0) * iw), ch / ((sf.y1 - sf.y0) * ih));
  const w = iw * s, h = ih * s;
  const clampOff = (o: number, view: number, a: number, b: number) => { if (o + a < 0) o = -a; if (o + b > view) o = view - b; return o; };
  const ox = clampOff((cw - w) / 2, cw, sf.x0 * w, sf.x1 * w);
  const oy = clampOff((ch - h) / 2, ch, sf.y0 * h, sf.y1 * h);
  ctx.globalAlpha = 1;
  if (w < cw || h < ch) { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, cw, ch); }
  ctx.drawImage(img, ox, oy, w, h);
  if (blend && hb) { ctx.globalAlpha = blend; ctx.drawImage(hb[0], ox, oy, w, h); ctx.globalAlpha = 1; }
  const k = cw / (canvas.clientWidth || cw);
  canvas.dataset.safe = [ox + sf.x0 * w, oy + sf.y0 * h, ox + sf.x1 * w, oy + sf.y1 * h].map((v) => Math.round(v / k)).join(",");
  drawnKey = key;
  canvas.dataset.frame = String(blend > 0.5 && hb ? hb[1] : ha[1]);
  canvas.dataset.hd = ha[0] === finale ? "1" : "0";
}
const avifOk: Promise<boolean> = new Promise((res) => {
  const im = new Image();
  im.onload = () => res(im.width > 0); im.onerror = () => res(false);
  im.src = "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A=";
});
async function decode(i: number, my: number) {
  const b = blobs[i];
  if (!b || decoded.has(i) || pending.has(i)) return;
  pending.add(i);
  try {
    let f: Frame;
    if (typeof b !== "string" && canBitmap) f = await createImageBitmap(b);
    else { const im = new Image(); im.decoding = "async"; im.src = typeof b === "string" ? b : URL.createObjectURL(b); await im.decode(); f = im; }
    if (my !== gen) { if ("close" in f) f.close(); return; }
    decoded.set(i, f);
    canvas.dataset.decoded = String(decoded.size);
    if (Math.abs(i - current) < 3 || drawnKey === "") draw(curF);
  } catch { /* keep the nearest decoded frame */ } finally { pending.delete(i); }
}
/** Keep [cur-2, cur+window) decoded, drop the rest (hi tier); decode the nearest missing first. */
let pumping = false;
async function pump() {
  if (pumping) return;
  pumping = true;
  const my = gen;
  try {
    for (;;) {
      if (my !== gen) return;
      const lo = Math.max(0, current - 2), hi = Math.min(count - 1, current + windowSize);
      for (const [k, f] of decoded) if ((k < lo || k > hi) && k !== 0 && k !== count - 1) { if ("close" in f) f.close(); decoded.delete(k); }
      const want: number[] = [];
      for (let i = current; i <= hi && want.length < 3; i++) if (blobs[i] && !decoded.has(i) && !pending.has(i)) want.push(i);
      if (!want.length) return;
      await Promise.all(want.map((i) => decode(i, my)));
    }
  } finally { pumping = false; }
}
/** Full-resolution still of the last frame (same composition), shown once the film lands: crisp on every phone. */
async function loadFinale(my: number, url: string) {
  try {
    const blob = await fetch(url).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob(); });
    let f: Frame;
    if (canBitmap) f = await createImageBitmap(blob);
    else { const im = new Image(); im.decoding = "async"; im.src = URL.createObjectURL(blob); await im.decode(); f = im; }
    if (my !== gen) { if ("close" in f) f.close(); return; }
    finale = f; drawnKey = "";
    if (Math.floor(curF) >= count - 1) draw(curF);
  } catch { /* the film's own last frame stays */ }
}
async function loadFrames() {
  const my = ++gen;
  decoded.forEach((f) => "close" in f && f.close());
  decoded.clear(); pending.clear(); drawnKey = "";
  if (finale && "close" in finale) finale.close();
  finale = null;
  const m: Manifest = await fetch("film/manifest.json").then((r) => r.json()).catch(() => ({ count: 75, p: { w: 720, h: 1280 }, l: { w: 1440, h: 810 } }) as Manifest);
  if (my !== gen) return;
  count = m.count;
  if (m.safe) safe = m.safe;
  const hiKey = (kind === "p" ? "ph" : "lh") as "ph" | "lh";
  const dir = m[hiKey] && wantHi() ? hiKey : kind;
  frameW = (m[dir] ?? m[kind]).w;
  const fin = wantFinaleHd ? m.finale?.[kind] : undefined;
  baseW = Math.max(frameW, fin?.w ?? 0); // size the canvas for the crisp finale still so it is not upscaled by the browser
  lastCss = ""; size();
  windowSize = dir === hiKey ? 30 : count; // hi: ~30 × 8 MB decoded max; std: all frames (≈3.7 MB each)
  const ext = (m.formats ?? ["webp"]).includes("avif") && (await avifOk) ? "avif" : "webp";
  canvas.dataset.fmt = ext;
  canvas.dataset.tier = dir === hiKey ? "hi" : "std";
  const src = (i: number) => `film/${dir}/${String(i).padStart(3, "0")}.${ext}`;
  blobs = Array(count).fill(null);
  const get = async (i: number) => {
    try {
      blobs[i] = canBitmap ? await fetch(src(i)).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob(); }) : src(i);
      if (my !== gen) return;
      if (i === 0 || i === count - 1) await decode(i, my);
      pump();
    } catch { /* skipped frame: neighbours cover it */ }
  };
  await get(0);
  draw(0);
  if (fin) loadFinale(my, `film/finale-${kind}.${ext}`);
  const order = [...Array(count).keys()].slice(1);
  let next = 0;
  const workers = lowNet ? 2 : 5;
  const worker = async () => { while (next < order.length && my === gen) await get(order[next++]); };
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


/* ---------- playback ---------- */
type State = "idle" | "playing" | "done";
let state: State = "idle";
const DUR = matchMedia("(pointer: coarse)").matches ? 5200 : 5600;
const HOLD = 1400; // linger on the RC 200 finale before moving on
const next = () => document.getElementById("after-film")!;
const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) * 0.82 + t * 0.18; // never stalls
let lenis: { stop(): void; start(): void; scrollTo(t: number | HTMLElement, o?: Record<string, unknown>): void; raf(t: number): void } | null = null;
const html = document.documentElement;
function lock(v: boolean) {
  html.classList.toggle("film-lock", v);
  if (v) lenis?.stop(); else lenis?.start();
}
function setFrame(p: number) {
  const f = Math.min(count - 1, Math.max(0, p * (count - 1)));
  const i = Math.round(f);
  if (i !== current) { current = i; pump(); }
  draw(f);
  capAt(p);
}
function play() {
  if (state !== "idle") return;
  state = "playing";
  film.dataset.state = state;
  lock(true);
  pump();
  // wall-clock timing; if a frame is not decoded yet the film waits (never skips), at most 2.5 s in total
  const t0 = performance.now();
  let stalled = 0, last = t0, budget = 2500;
  const step = (now: number) => {
    const dt = now - last; last = now;
    const f = easeIO(Math.min(1, (now - t0 - stalled) / DUR)) * (count - 1);
    const need = Math.min(count - 1, Math.ceil(f) + 1);
    if (!decoded.has(need) && budget > 0) { budget -= dt; stalled += dt; pump(); }
    const t = Math.min(1, (now - t0 - stalled) / DUR);
    setFrame(easeIO(t));
    if (t < 1) requestAnimationFrame(step);
    else { current = count - 1; setFrame(1); setTimeout(finish, HOLD); }
  };
  requestAnimationFrame(step);
}
function finish() {
  state = "done";
  film.dataset.state = state;
  const el = next();
  const top = el.getBoundingClientRect().top + scrollY;
  const done = () => { lock(false); document.body.classList.add("film-done"); };
  if (lenis) { lenis.start(); lenis.scrollTo(top, { duration: 1.3, lock: true, force: true, easing: (x: number) => 1 - Math.pow(1 - x, 3), onComplete: done }); }
  else { html.classList.remove("film-lock"); scrollTo({ top, behavior: "smooth" }); setTimeout(done, 900); }
}
function reset() {
  state = "idle";
  film.dataset.state = state;
  document.body.classList.remove("film-done");
  current = 0; draw(0); capAt(0); pump();
}

// one gesture (wheel, swipe, key, tap on the hint) starts it; nothing scrolls while it plays
const atTop = () => scrollY < 4;
let ty0 = 0;
// listeners live on the film/header only, so the rest of the page keeps fully passive, compositor-driven scrolling.
// While idle/playing the film has touch-action:none (CSS), so a swipe there never starts a native scroll.
const zones = [film, document.querySelector<HTMLElement>(".site-header")].filter(Boolean) as HTMLElement[];
for (const z of zones) {
  z.addEventListener("wheel", (e) => {
    if (state === "playing") { e.preventDefault(); return; }
    if (state === "idle" && atTop() && e.deltaY > 0) { e.preventDefault(); play(); }
  }, { passive: false });
  z.addEventListener("touchstart", (e) => { ty0 = e.touches[0]?.clientY ?? 0; }, { passive: true });
  z.addEventListener("touchmove", (e) => {
    if (state === "idle" && atTop() && ty0 - (e.touches[0]?.clientY ?? ty0) > 10) play();
  }, { passive: true });
}
addEventListener("keydown", (e) => {
  const k = ["ArrowDown", "PageDown", " ", "End", "Spacebar"];
  if (!k.includes(e.key) || (e.target as HTMLElement).closest?.("input,textarea,select")) return;
  if (state === "playing") { e.preventDefault(); return; }
  if (state === "idle" && atTop()) { e.preventDefault(); play(); }
});
hint.addEventListener("click", () => atTop() && play());
// back at the very top: reset so it can replay; landed further down some other way: show the finale
let raf = 0;
addEventListener("scroll", () => {
  if (raf) return;
  raf = requestAnimationFrame(() => {
    raf = 0;
    const header = document.querySelector<HTMLElement>(".site-header");
    header?.classList.toggle("is-solid", scrollY > film.offsetHeight - 80 || (state === "done" && scrollY > 6));
    if (state === "done" && scrollY <= 2 && !html.classList.contains("film-lock")) reset();
    else if (state === "idle" && scrollY > film.offsetHeight * 0.5) { state = "done"; film.dataset.state = state; current = count - 1; pump(); draw(current); capAt(1); document.body.classList.add("film-done"); }
    if (state === "done") document.body.classList.toggle("film-done", scrollY > film.offsetHeight * 0.4);
  });
}, { passive: true });

async function initSmooth() {
  const { default: Lenis } = await import("lenis");
  const touch = matchMedia("(pointer: coarse)").matches;
  lenis = new Lenis({ lerp: touch ? 0.12 : 0.09, smoothWheel: true, syncTouch: false }) as unknown as typeof lenis;
  const loop = (t: number) => { lenis!.raf(t); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  if (state === "playing") lenis!.stop();
}

if ("scrollRestoration" in history && !location.hash) { history.scrollRestoration = "manual"; scrollTo(0, 0); }
size();
addEventListener("resize", () => {
  const k = innerWidth / innerHeight < 1 ? "p" : "l";
  if (k !== kind) { kind = k; lastCss = ""; loadFrames(); }
  size();
});
if (reduced) {
  // no autoplay: the finale is shown still and the page scrolls normally
  html.classList.add("reduced");
  document.body.classList.add("film-done");
  state = "done";
  film.dataset.state = state;
  loadFrames().then(() => { current = count - 1; pump(); draw(current); });
  capAt(1);
  caps.intro.style.opacity = "0";
} else {
  film.dataset.state = state;
  loadFrames();
  capAt(0);
  initSmooth();
}
