import { BRAND, telHref, fmtPhone } from "../config";
import { esc } from "./format";
import { localList } from "./wishlist";

const NAV = [
  ["buy.html", "Buy a bike"],
  ["sell.html", "Sell your bike"],
  ["service.html", "Service"],
  ["finance.html", "Finance"],
  ["locations.html", "Visit us"],
];

const icon = {
  phone: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" fill="currentColor"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.5 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.5 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
  user: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 20.5c1.4-3.7 4.4-5.5 8-5.5s6.6 1.8 8 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  wa: `<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.6 3.6 0 0 0-1.1 2.7 6.3 6.3 0 0 0 1.3 3.3 14.4 14.4 0 0 0 5.5 4.9c2 .9 2.9.9 3.9.8a3.4 3.4 0 0 0 2.2-1.6 2.8 2.8 0 0 0 .2-1.6c-.1-.1-.3-.2-.6-.4z"/></svg>`,
};
export { icon };

export function brandMark(): string {
  if (BRAND.logo) return `<img class="logo" src="${esc(BRAND.logo)}" alt="${esc(BRAND.logoAlt)}" width="44" height="44"><span class="wm"><b>${esc(BRAND.short)}</b> Bikes</span>`;
  const [a, ...rest] = BRAND.name.split(" ");
  return `<span class="mark" aria-hidden="true"><svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M9 20.5 16 9l7 11.5" fill="none" stroke="var(--accent)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="wm"><b>${esc(a)}</b>${rest.length ? " " + esc(rest.join(" ")) : ""}</span>`;
}

export function waLink(text = `Hi ${BRAND.name}, I'd like to know more.`) {
  return `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(text)}`;
}

/** Injects header, footer, WhatsApp button and demo ribbon. Call once per page. */
export function mountLayout(opts: { overlay?: boolean; active?: string } = {}) {
  const path = opts.active ?? location.pathname.split("/").pop() ?? "";
  const header = document.createElement("header");
  header.className = "site-header" + (opts.overlay ? " is-overlay" : "");
  header.innerHTML = `
    <a class="brand" href="./" aria-label="${esc(BRAND.name)} home">${brandMark()}</a>
    <nav class="nav-desk" aria-label="Main">${NAV.map(([h, t]) => `<a href="${h}"${path === h ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>
    <div class="head-actions">
      <a class="icon-btn call-btn" href="${telHref(BRAND.phones[0])}" aria-label="Call ${esc(BRAND.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" fill="currentColor"/></svg></a>
      <a class="icon-btn" href="wishlist.html" aria-label="Wishlist">${icon.heart}<span class="badge" data-wish-count hidden></span></a>
      <a class="icon-btn" href="login.html" aria-label="Account" data-account>${icon.user}</a>
      <button class="icon-btn menu-btn" aria-label="Open menu" aria-expanded="false" aria-controls="drawer">${icon.menu}</button>
    </div>`;
  document.body.prepend(header);

  // full-screen menu sheet: always in the DOM (inert when closed) so it can animate both ways
  const drawer = document.createElement("div");
  drawer.id = "drawer";
  drawer.className = "drawer";
  drawer.inert = true;
  drawer.innerHTML = `<div class="drawer-panel" role="dialog" aria-modal="true" aria-label="Menu">
      <div class="drawer-top"><a class="brand" href="./" aria-label="${esc(BRAND.name)} home">${brandMark()}</a><button class="drawer-close" aria-label="Close menu">×</button></div>
      <nav>${NAV.map(([h, t], i) => `<a href="${h}" style="--i:${i}"${path === h ? ' aria-current="page"' : ""}>${t}<span aria-hidden="true">→</span></a>`).join("")}</nav>
      <div class="drawer-more"><a href="wishlist.html">Wishlist</a><a href="about.html">About</a><a href="faq.html">FAQ</a><a href="login.html">Sign in</a></div>
      <div class="drawer-phones">${BRAND.phones.map((p) => `<a class="btn btn-ghost" href="${telHref(p)}">Call ${fmtPhone(p)}</a>`).join("")}</div>
      <a class="btn btn-wa" href="${waLink()}" target="_blank" rel="noopener">${icon.wa} Chat on WhatsApp</a>
    </div>`;
  document.body.append(drawer);
  const btn = header.querySelector<HTMLButtonElement>(".menu-btn")!;
  const open = (v: boolean) => {
    drawer.classList.toggle("open", v);
    drawer.inert = !v;
    btn.setAttribute("aria-expanded", String(v));
    btn.setAttribute("aria-label", v ? "Close menu" : "Open menu");
    document.documentElement.classList.toggle("no-scroll", v);
    if (v) drawer.querySelector<HTMLElement>("nav a")?.focus({ preventScroll: true });
    else btn.focus({ preventScroll: true });
  };
  btn.addEventListener("click", () => open(!drawer.classList.contains("open")));
  drawer.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    if (t === drawer || t.closest(".drawer-close")) open(false);
    else if (t.closest("a")) { drawer.classList.remove("open"); document.documentElement.classList.remove("no-scroll"); }
  });
  document.addEventListener("keydown", (e) => e.key === "Escape" && drawer.classList.contains("open") && open(false));
  addEventListener("pageshow", () => drawer.classList.contains("open") && open(false));

  if (!opts.overlay) {
    const onScroll = () => header.classList.toggle("is-scrolled", scrollY > 8);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `
    <div class="wrap foot-grid">
      <div>
        <a class="brand" href="./">${brandMark()}</a>
        <p class="muted">${esc(BRAND.tagline)}. Pre-owned sport, naked and Royal Enfield bikes in Trichy. ${esc(BRAND.trustLine)}</p>
        <p class="foot-phones">${BRAND.phones.map((p) => `<a href="${telHref(p)}">📞 ${fmtPhone(p)}</a>`).join("")}</p>
        <a class="btn btn-wa" href="${waLink()}" target="_blank" rel="noopener">${icon.wa} WhatsApp us</a>
      </div>
      <div><h3>Buy</h3><a href="buy.html">All bikes</a><a href="buy.html?brand=KTM">KTM</a><a href="buy.html?brand=Royal%20Enfield">Royal Enfield</a><a href="buy.html?brand=Bajaj">Bajaj</a><a href="wishlist.html">Wishlist</a></div>
      <div><h3>Sell & services</h3><a href="sell.html">Sell your bike</a><a href="service.html#service">Book a service</a><a href="finance.html">Finance & EMI</a><a href="service.html#exchange">Exchange</a></div>
      <div><h3>Chozhanadu</h3><a href="about.html">About</a><a href="locations.html">Visit us</a><a href="faq.html">FAQ</a><a href="${esc(BRAND.instagram)}" target="_blank" rel="noopener">Instagram</a><a href="${esc(BRAND.youtube)}" target="_blank" rel="noopener">YouTube</a><a href="admin.html">Staff login</a></div>
    </div>
    <div class="wrap foot-base">
      <p>© ${new Date().getFullYear()} ${esc(BRAND.name)}, ${esc(BRAND.city)}. ${BRAND.demo ? "Preview site — listings are sample data based on past posts; availability and details to be confirmed." : ""}</p>
      <p>${BRAND.showrooms.map((s) => esc(s.address) + (s.addressConfirmed ? "" : " (address to be confirmed)")).join(" · ")}</p>
    </div>`;
  document.body.append(footer);

  const fab = document.createElement("a");
  fab.className = "wa-fab";
  fab.href = waLink();
  fab.target = "_blank";
  fab.rel = "noopener";
  fab.setAttribute("aria-label", "Chat on WhatsApp");
  fab.innerHTML = icon.wa;
  document.body.append(fab);

  // thumb-reach action bar on phones (the bike page has its own contextual one)
  const page = document.body.dataset.page;
  if (!["bike", "admin"].includes(page ?? "")) {
    const bar = document.createElement("nav");
    bar.className = "m-bar";
    bar.setAttribute("aria-label", "Quick actions");
    const main = page === "buy" ? `<a class="btn btn-primary" href="sell.html">Sell your bike</a>` : `<a class="btn btn-primary" href="buy.html">Browse bikes</a>`;
    bar.innerHTML = `<a class="btn btn-ghost" href="${telHref(BRAND.phones[0])}" aria-label="Call ${esc(BRAND.name)}">${icon.phone}<span>Call</span></a><a class="btn btn-wa" href="${waLink()}" target="_blank" rel="noopener" aria-label="WhatsApp ${esc(BRAND.name)}">${icon.wa}<span>WhatsApp</span></a>${main}`;
    document.body.append(bar);
    document.body.classList.add("has-mbar");
  }
  reveal();

  if (BRAND.demo && !opts.overlay) {
    const rib = document.createElement("div");
    rib.className = "demo-ribbon";
    rib.innerHTML = `Preview · sample listings based on past posts — call to check availability`;
    header.after(rib);
  }

  const updateWish = () => {
    const n = localList().length;
    const b = header.querySelector<HTMLElement>("[data-wish-count]")!;
    b.hidden = n === 0;
    b.textContent = String(n);
  };
  updateWish();
  document.addEventListener("wishlist:change", updateWish);
  document.title = document.title.replace(/Chozhanadu Bikes/g, BRAND.name);
  document.querySelectorAll("[data-brand]").forEach((el) => (el.textContent = BRAND.name));
  document.querySelectorAll("[data-city]").forEach((el) => (el.textContent = BRAND.city));
}

let toastT = 0;
export function toast(msg: string, kind: "ok" | "err" = "ok") {
  let t = document.querySelector<HTMLElement>(".toast");
  if (!t) {
    t = document.createElement("div");
    t.className = "toast";
    t.setAttribute("role", "status");
    t.setAttribute("aria-live", "polite");
    document.body.append(t);
  }
  t.textContent = msg;
  t.dataset.kind = kind;
  t.classList.add("show");
  clearTimeout(toastT);
  toastT = window.setTimeout(() => t!.classList.remove("show"), 3800);
}

/** Fade/rise content in as it scrolls into view. Things already on screen are left alone (no LCP delay). */
const RV = ".section-head, .panel, .card, .svc, .faq details, .foot-grid > div, .page-hero + .wrap > .note";
function reveal() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    io.unobserve(e.target);
  }), { rootMargin: "0px 0px -6% 0px" });
  const scan = (root: ParentNode) => {
    let k = 0;
    root.querySelectorAll<HTMLElement>(RV).forEach((el) => {
      if (el.dataset.rv) return;
      el.dataset.rv = "1";
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.classList.add("rv");
      el.style.setProperty("--d", `${(k++ % 3) * 70}ms`);
      io.observe(el);
    });
  };
  scan(document);
  new MutationObserver((ms) => { if (ms.some((m) => m.addedNodes.length)) scan(document); }).observe(document.getElementById("main") ?? document.body, { childList: true, subtree: true });
}
