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
    <video class="film-canvas" muted playsinline preload="auto" disablepictureinpicture aria-hidden="true" tabindex="-1"></video>
    <div class="film-reel" aria-hidden="true"></div>
    <canvas class="film-hd" aria-hidden="true"></canvas>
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

/* ---------- cinematic film: one real, hardware-decoded video; one gesture plays it all the way through ---------- */
type Safe = { x0: number; x1: number; y0: number; y1: number };
type Manifest = { count: number; safe?: { p: Safe; l: Safe }; formats?: string[] };
/** Region of each frame (0..1) that always contains the whole bike; layout never crops it. */
let safe: { p: Safe; l: Safe } = { p: { x0: 0.15, x1: 0.85, y0: 0.46, y1: 0.88 }, l: { x0: 0.22, x1: 0.78, y0: 0.3, y1: 0.96 } };
const video = document.querySelector<HTMLVideoElement>(".film-canvas")!;
const film = document.querySelector<HTMLElement>(".film")!;
const reelEl = document.querySelector<HTMLElement>(".film-reel")!;
const stage = film.querySelector<HTMLElement>(".film-stage")!;
let kind: "p" | "l" = innerWidth / innerHeight < 1 ? "p" : "l";
let count = 91;
let cssW = 0, cssH = 0;
const nav = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
const lowNet = !!nav.connection?.saveData || /(^|-)2g/.test(nav.connection?.effectiveType ?? "");

// ---- sharp finale still: crossfades in over the video's last frame (one draw, then compositor-only) ----
type Pic = ImageBitmap | HTMLImageElement;
let finale: Pic | null = null;
const hdCanvas = document.querySelector<HTMLCanvasElement>(".film-hd")!;
const hdCtx = hdCanvas.getContext("2d")!;
let hdOn = false, hdDrawn = false, wantHd = false;
const fw = (f: Pic) => ("naturalWidth" in f ? f.naturalWidth : f.width);
const fh = (f: Pic) => ("naturalHeight" in f ? f.naturalHeight : f.height);
/** Where an image of iw x ih is placed on a cw x ch box: cover the screen, shrink if that would crop the bike's safe box. */
function geom(iw: number, ih: number, cw: number, ch: number) {
  const sf = safe[kind];
  const s = Math.min(Math.max(cw / iw, ch / ih), cw / ((sf.x1 - sf.x0) * iw), ch / ((sf.y1 - sf.y0) * ih));
  const w = iw * s, h = ih * s;
  const clampOff = (o: number, view: number, a: number, b: number) => { if (o + a < 0) o = -a; if (o + b > view) o = view - b; return o; };
  const ox = clampOff((cw - w) / 2, cw, sf.x0 * w, sf.x1 * w);
  const oy = clampOff((ch - h) / 2, ch, sf.y0 * h, sf.y1 * h);
  return { ox, oy, w, h, sf };
}
/** Size/position the video (and redraw the still) once per resize; nothing is measured while playing. */
function layout() {
  cssW = stage.clientWidth; cssH = stage.clientHeight;
  const vw = kind === "p" ? 1080 : 1920, vh = kind === "p" ? 1920 : 1080;
  const g = geom(vw, vh, cssW, cssH);
  video.style.width = `${g.w}px`; video.style.height = `${g.h}px`; video.style.left = `${g.ox}px`; video.style.top = `${g.oy}px`;
  video.dataset.safe = [g.ox + g.sf.x0 * g.w, g.oy + g.sf.y0 * g.h, g.ox + g.sf.x1 * g.w, g.oy + g.sf.y1 * g.h].map(Math.round).join(",");
  const rw = Math.max(cssW, (cssH * 9) / 16);
  reelEl.style.setProperty("--rw", `${rw}px`); reelEl.style.setProperty("--rh", `${(rw * 16) / 9}px`);
  hdDrawn = false;
  if (hdOn) drawHd();
}
function drawHd() {
  if (!finale) return;
  const dpr = Math.min(devicePixelRatio || 1, kind === "p" ? 1.5 : 3);
  const w = Math.round(cssW * dpr), h = Math.round(cssH * dpr);
  if (hdCanvas.width !== w || hdCanvas.height !== h) { hdCanvas.width = w; hdCanvas.height = h; hdDrawn = false; }
  if (hdDrawn) return;
  const g = geom(fw(finale), fh(finale), w, h);
  hdCtx.imageSmoothingQuality = "high";
  hdCtx.fillStyle = "#000"; hdCtx.fillRect(0, 0, w, h);
  hdCtx.drawImage(finale, g.ox, g.oy, g.w, g.h);
  hdDrawn = true;
}
function showHd(on: boolean) {
  wantHd = on;
  if (on && !finale) return; // shown as soon as it has loaded
  if (on === hdOn) return;
  hdOn = on;
  if (on) drawHd();
  hdCanvas.classList.toggle("on", on);
  video.dataset.hd = on ? "1" : "0";
}
const avifOk: Promise<boolean> = new Promise((res) => {
  const im = new Image();
  im.onload = () => res(im.width > 0); im.onerror = () => res(false);
  im.src = "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A=";
});
let assetGen = 0;
async function loadFinale(my: number, url: string) {
  try {
    const blob = await fetch(url).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob(); });
    let f: Pic;
    if (typeof createImageBitmap === "function") f = await createImageBitmap(blob);
    else { const im = new Image(); im.decoding = "async"; im.src = URL.createObjectURL(blob); await im.decode(); f = im; }
    if (my !== assetGen) { if ("close" in f) f.close(); return; }
    finale = f; hdDrawn = false; hdOn = false;
    if (!wantHd && kind === "p" && state === "idle") drawHd(); // pre-draw while nothing is animating
    showHd(wantHd);
  } catch { /* the video's own last frame stays */ }
}
/** H.264 MP4 wherever it plays (hardware decode); WebM only where the browser has no H.264. */
const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
// weaker phones / slow networks get the 720p 30 fps cut (1.5-2 MB): it buffers in a second or two and always decodes smoothly
const lite = lowNet || /(^|-)3g/.test(nav.connection?.effectiveType ?? "") || (mem !== undefined && mem <= 3) || (navigator.hardwareConcurrency || 8) <= 4;
function pickSource(): { src: string; fmt: string } | null {
  if (video.canPlayType('video/mp4; codecs="avc1.640028"')) return { src: `film/film-${kind}${lite ? "-lite" : ""}.mp4`, fmt: lite ? "mp4-lite" : "mp4" };
  if (video.canPlayType('video/webm; codecs="vp9"')) return { src: `film/film-${kind}.webm`, fmt: "webm" };
  return null;
}
let hasVideo = false, ready = false, videoKind = "";
/* ---- phones: the intro is 8 small stills shown through a ring of 3 slots. A fade only starts once the next picture is decoded,
   and the old picture stays opaque underneath until the new one is fully in, so a slow phone can only run late, never go black. ---- */
type ReelData = { R: number; fade: number; layers: { k: string }[] };
let reelData: ReelData | null = null, reelOn = false, reelFailed = false, reelGen = 0;
let reelSlots: HTMLElement[] = [], reelUrls: string[] = [], reelReady: Promise<void>[] = [];
const REEL_G = 650, REEL_XT = 480, REEL_N = 8, REEL_SIDE = [0, -1, 1, 0, -1, 1, 0, 1]; // ms between bikes, transition ms, which side each bike drops in from
const canReel = typeof Element.prototype.animate === "function";
const useReel = () => kind === "p" && canReel && !reelFailed;
const slotImg = (k: number) => reelSlots[k % 3].firstChild as HTMLImageElement;
function prepSlot(k: number) {
  const im = slotImg(k);
  if (im.dataset.k !== String(k)) { im.dataset.k = String(k); im.src = reelUrls[k]; }
  return (reelReady[k] = im.decode().catch(() => undefined));
}
function parkSlots() {
  for (const d of reelSlots) { d.getAnimations().forEach((x) => x.cancel()); d.style.display = "none"; d.style.opacity = "1"; d.style.zIndex = "0"; }
  if (!reelSlots.length) return;
  reelSlots[0].style.display = ""; prepSlot(0); prepSlot(1);
}
function stopReel() {
  reelGen++; reelOn = false;
  for (const d of reelSlots) d.getAnimations().forEach((x) => x.cancel());
  reelSlots = []; reelReady = []; reelEl.textContent = "";
  for (const u of reelUrls) URL.revokeObjectURL(u);
  reelUrls = [];
}
async function loadReel() {
  const my = ++reelGen;
  stopReel(); reelGen = my; reelOn = true; ready = false; hasVideo = true;
  video.removeAttribute("src"); video.load();
  video.dataset.fmt = "reel"; video.dataset.tier = "reel"; video.dataset.decoded = "0";
  try {
    reelData ??= await fetch("film/reel.json").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<ReelData>; });
    const data = reelData!;
    const ext = !lite && (await avifOk) ? "avif" : "webp"; // WebP decodes faster on weak CPUs
    // all pictures are fetched once as blobs (about 0.7 MB): nothing touches the network while it plays
    const urls = await Promise.all(data.layers.map((L) => fetch(`film/reel/${L.k}.${ext}`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob(); }).then((b) => URL.createObjectURL(b))));
    if (my !== reelGen) { urls.forEach((u) => URL.revokeObjectURL(u)); return; }
    reelUrls = urls;
    reelSlots = [0, 1, 2].map(() => {
      const d = document.createElement("div"); d.className = "reel-layer"; d.style.display = "none";
      const im = new Image(); im.decoding = "async"; im.alt = ""; im.draggable = false;
      d.append(im); reelEl.append(d);
      return d;
    });
    parkSlots();
    await Promise.all([reelReady[0], reelReady[1]]);
    if (my !== reelGen) return;
    ready = true; video.dataset.decoded = String(count);
    if (pending) begin();
  } catch {
    // something failed to load: fall back to the regular video
    if (my !== reelGen) return;
    reelFailed = true; stopReel(); loadVideo();
  }
}
function loadVideo() {
  videoKind = kind; ready = false;
  if (useReel()) { void loadReel(); layout(); return; }
  if (reelOn) stopReel();
  const pick = pickSource();
  hasVideo = !!pick;
  video.dataset.decoded = "0";
  video.dataset.tier = "video";
  video.poster = `film/${kind === "p" ? "ph" : "lh"}/000.webp`;
  if (pick) { video.dataset.fmt = pick.fmt; video.preload = lowNet ? "metadata" : "auto"; video.src = pick.src; video.load(); }
  layout();
}
video.addEventListener("canplaythrough", () => { ready = true; video.dataset.decoded = String(count); if (pending) begin(); });
async function loadAssets() {
  const my = ++assetGen;
  const m: Manifest = await fetch("film/manifest.json").then((r) => r.json()).catch(() => ({ count: 91 }) as Manifest);
  if (my !== assetGen) return;
  count = m.count;
  if (m.safe) safe = m.safe;
  if (finale && "close" in finale) finale.close();
  finale = null; hdOn = false; hdDrawn = false; hdCanvas.classList.remove("on");
  if (!reduced && videoKind !== kind) loadVideo(); else layout();
  const fext = (m.formats ?? ["webp"]).includes("avif") && (await avifOk) ? "avif" : "webp";
  void loadFinale(my, `film/finale-${kind}.${fext}`);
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
  [caps.a, 0.15, 0.33],
  [caps.b, 0.36, 0.57],
  [caps.c, 0.6, 0.76],
];
const lastStyle = new WeakMap<HTMLElement, string>();
function put(el: HTMLElement, o: number, y: number) {
  const op = o < 0.01 ? "0" : o > 0.99 ? "1" : o.toFixed(3);
  const tr = y === 0 ? "" : `translate3d(0,${y.toFixed(1)}px,0)`;
  const k = op + "|" + tr;
  if (lastStyle.get(el) === k) return;
  lastStyle.set(el, k);
  el.style.opacity = op;
  el.style.transform = tr;
}
let lastLive: boolean | null = null, lastHint = "", lastBar = "";
function capAt(p: number) {
  const fade = 0.05;
  put(caps.intro, Math.max(0, 1 - p / 0.14), -p * 300);
  for (const [el, a, b] of windows) {
    const o = Math.min(1, Math.max(0, Math.min((p - a) / fade, (b - p) / fade)));
    put(el, o, (1 - o) * 24);
  }
  const e = Math.min(1, Math.max(0, (p - 0.86) / 0.08));
  put(caps.end, e, (1 - e) * 30);
  const live = e > 0.5;
  if (live !== lastLive) { lastLive = live; caps.end.classList.toggle("live", live); }
  const hv = p > 0.03 ? "0" : "1";
  if (hv !== lastHint) { lastHint = hv; hint.style.opacity = hv; }
  const bv = `scaleX(${p.toFixed(3)})`;
  if (bv !== lastBar) { lastBar = bv; bar.style.transform = bv; }
}

/* ---------- playback ---------- */
type State = "idle" | "playing" | "done";
let state: State = "idle";
const HOLD = 1400; // linger on the RC 200 finale before moving on
const next = () => document.getElementById("after-film")!;
// the camera moves and dissolves are baked into the video, so film progress (for captions) is simply playback time
let lenis: { stop(): void; start(): void; scrollTo(t: number | HTMLElement, o?: Record<string, unknown>): void; raf(t: number): void } | null = null;
const html = document.documentElement;
function lock(v: boolean) {
  html.classList.toggle("film-lock", v);
  if (v) lenis?.stop(); else lenis?.start();
}
let lastIdx = -1;
function setProgress(p: number) {
  const i = Math.round(Math.min(1, Math.max(0, p)) * (count - 1));
  if (i !== lastIdx) { lastIdx = i; video.dataset.frame = String(i); }
  capAt(p);
}
function toFinale() { setProgress(1); showHd(true); setTimeout(finish, HOLD); }
// never start until the whole film is buffered: no mid-film stalls. (If the network is very slow, start anyway after 6 s.)
let pending = false;
const hintLabel = hint.querySelector("span");
function play() {
  if (state !== "idle") return;
  if (hasVideo && !ready) {
    if (!pending) { pending = true; if (hintLabel) hintLabel.textContent = "Loading"; setTimeout(() => { if (pending) begin(); }, 6000); }
    return;
  }
  begin();
}
function begin() {
  if (state !== "idle") return;
  pending = false;
  if (hintLabel) hintLabel.textContent = "Swipe up";
  state = "playing";
  film.dataset.state = state;
  lock(true);
  if (!hasVideo) { toFinale(); return; } // no video support: straight to the finale
  if (reelOn && reelData) { if (finale && !hdDrawn) drawHd(); startReel(reelData); return; } // draw the big finale canvas now (hidden), not mid-animation
  if (video.currentTime > 0.01) video.currentTime = 0;
  void video.play().catch(() => toFinale());
  const tick = () => {
    if (state !== "playing" || video.ended) return;
    setProgress(video.duration ? Math.min(1, video.currentTime / video.duration) : 0);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
/** drives the pictures, captions and progress from one clock; if a picture is late the whole clock waits for it */
function startReel(d: ReelData) {
  const gen = reelGen;
  const R = (REEL_N - 1) * REEL_G + REEL_XT + 350, F = d.fade * 1000;
  const live = () => state === "playing" && gen === reelGen;
  let shift = 0;
  const t0 = performance.now();
  const zoom = (from: string, mid: string, to: string, ms: number, xt: number, fade: boolean) => ({
    kf: [{ transform: from, opacity: fade ? 0 : 1, offset: 0, easing: "cubic-bezier(.16,.84,.3,1)" }, { transform: mid, opacity: 1, offset: xt / ms }, { transform: to, opacity: 1, offset: 1 }],
    ms,
  });
  parkSlots();
  const first = zoom("scale(1.16)", "scale(1.04)", "scale(1.12)", 1300, 560, false);
  reelSlots[0].animate(first.kf, { duration: first.ms, fill: "both", easing: "linear" });
  void (async () => {
    for (let k = 1; k < REEL_N && live(); k++) {
      const due = () => t0 + k * REEL_G + shift;
      const wait = due() - performance.now();
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      await (reelReady[k] ?? prepSlot(k));
      if (!live()) return;
      const lag = performance.now() - due();
      if (lag > 25) shift += lag; // a slow phone: everything waits for the picture instead of showing a hole
      const slot = reelSlots[k % 3], prev = reelSlots[(k - 1) % 3];
      const side = REEL_SIDE[k];
      slot.style.zIndex = String(k + 1); slot.style.display = "";
      const z = zoom(`translateX(${side * 7}%) scale(1.24)`, "scale(1.05)", "scale(1.13)", 1400, REEL_XT, true);
      slot.animate(z.kf, { duration: z.ms, fill: "both", easing: "linear" });
      // the previous bike is only released once the new one is fully opaque
      setTimeout(() => { if (live()) { prev.style.display = "none"; prev.getAnimations().forEach((x) => x.cancel()); } }, REEL_XT + 60);
      if (k + 1 < REEL_N) prepSlot(k + 1);
    }
  })();
  const tick = () => {
    if (!live()) return;
    const el = performance.now() - t0 - shift;
    if (el >= R) showHd(true);
    if (el >= R + F) { toFinale(); return; }
    setProgress(el < R ? 0.84 * (el / R) : 0.84 + 0.16 * Math.min(1, (el - R) / F));
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
video.addEventListener("ended", () => { if (state === "playing") toFinale(); });
/** Smooth eased scroll to y; plain rAF + one scrollTo per frame (no scroll library, no layout reads). */
function glide(y: number, ms: number, done: () => void) {
  const from = scrollY, dist = y - from, t0 = performance.now();
  const ease = (x: number) => 1 - Math.pow(1 - x, 3);
  const step = (now: number) => {
    const t = Math.min(1, (now - t0) / ms);
    scrollTo({ top: from + dist * ease(t), behavior: "instant" as ScrollBehavior });
    if (t < 1) requestAnimationFrame(step); else done();
  };
  requestAnimationFrame(step);
}
function finish() {
  state = "done";
  film.dataset.state = state;
  const top = next().getBoundingClientRect().top + scrollY;
  const done = () => { lock(false); document.body.classList.add("film-done"); };
  lenis?.stop();
  glide(top, 1300, done);
}
function reset() {
  state = "idle";
  film.dataset.state = state;
  document.body.classList.remove("film-done");
  video.pause();
  if (reelSlots.length) parkSlots();
  try { video.currentTime = 0; } catch { /* not seekable yet */ }
  showHd(false); lastIdx = -1; setProgress(0);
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
    else if (state === "idle" && scrollY > film.offsetHeight * 0.5) { state = "done"; film.dataset.state = state; try { if (video.duration) video.currentTime = video.duration; } catch { /* not seekable yet */ } setProgress(1); showHd(true); document.body.classList.add("film-done"); }
    if (state === "done") document.body.classList.toggle("film-done", scrollY > film.offsetHeight * 0.4);
  });
}, { passive: true });

async function initSmooth() {
  // smooth-wheel is only useful with a mouse; phones keep native compositor scrolling (nothing extra to run)
  if (!matchMedia("(pointer: fine)").matches) return;
  const { default: Lenis } = await import("lenis");
  lenis = new Lenis({ lerp: 0.09, smoothWheel: true, syncTouch: false }) as unknown as typeof lenis;
  const loop = (t: number) => { lenis!.raf(t); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  if (state === "playing") lenis!.stop();
}

if ("scrollRestoration" in history && !location.hash) { history.scrollRestoration = "manual"; scrollTo(0, 0); }
layout();
addEventListener("resize", () => {
  const k = innerWidth / innerHeight < 1 ? "p" : "l";
  if (k !== kind) { kind = k; void loadAssets(); } else layout();
});
if (reduced) {
  // no autoplay: the finale is shown still and the page scrolls normally
  html.classList.add("reduced");
  document.body.classList.add("film-done");
  state = "done";
  film.dataset.state = state;
  wantHd = true;
  void loadAssets();
  setProgress(1);
  caps.intro.style.opacity = "0";
} else {
  film.dataset.state = state;
  video.dataset.frame = "0"; lastIdx = 0;
  loadVideo(); // start downloading the film immediately; the manifest only supplies metadata
  void loadAssets();
  capAt(0);
  const idle = (window as unknown as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => void }).requestIdleCallback;
  if (idle) idle(() => void initSmooth(), { timeout: 2500 }); else setTimeout(() => void initSmooth(), 1200);
}
