import "../styles/base.css";
import "../styles/pages.css";
import { mountLayout } from "../lib/layout";
import { getBikes } from "../lib/data";
import { card, wireWish } from "../lib/card";
import { esc, qs } from "../lib/format";
import type { Bike } from "../lib/types";
import { swipeToClose } from "../lib/forms";
import seo from "../lib/seo-pages.json";

const chip = (name: string, [v, l]: string[]) => `<label class="chip"><input type="radio" name="${name}" value="${esc(v)}"${v === "" ? " checked" : ""}><span>${esc(l)}</span></label>`;
const group = (name: string, label: string, opts: string[][]) => `<fieldset class="fgroup" data-g="${name}"><legend>${label}</legend><div class="chips">${opts.map((o) => chip(name, o)).join("")}</div></fieldset>`;
const main = document.getElementById("main")!;
main.innerHTML = `<section class="wrap page-hero"><span class="eyebrow">Buy a bike</span><h1>Pre-owned bikes</h1><p>Sport, naked and Royal Enfield bikes in Trichy. Prices on request — call or enquire on any bike.</p></section>
<section class="wrap">
  <p class="note">Sample listings based on recent Instagram posts. Availability and details to be confirmed with the showroom.</p>
  <div class="buy-bar">
    <button class="btn btn-ghost filter-open" type="button" id="fopen" aria-controls="fsheet" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Filters <span class="fbadge" id="fbadge" hidden></span></button>
    <label class="sort"><span class="sr-only">Sort</span><select name="sort" form="f" id="sort"><option value="new">Newest model year</option><option value="old">Oldest model year</option><option value="km">Lowest km</option><option value="cc">Engine size</option></select></label>
  </div>
  <div class="fsheet" id="fsheet">
    <div class="fsheet-panel" role="dialog" aria-label="Filters">
      <div class="sheet-grab" aria-hidden="true"></div>
      <div class="sheet-head"><h2>Filters</h2><button class="sheet-x" type="button" id="fclose" aria-label="Close filters">×</button></div>
      <form class="filters" id="f" aria-label="Filter bikes">
        ${group("brand", "Brand", [["", "All"]])}
        ${group("cc", "Engine", [["", "Any"], ["0-160", "Up to 160 cc"], ["161-250", "161–250 cc"], ["251-450", "251–450 cc"], ["451-2000", "450 cc +"]])}
        ${group("year", "Model year", [["", "Any"], ...[2024, 2022, 2020, 2018, 2015].map((y) => [String(y), `${y}+`])])}
        ${group("km", "Km driven", [["", "Any"], ["10000", "< 10k"], ["20000", "< 20k"], ["30000", "< 30k"]])}
        ${group("body", "Type", [["", "All"], ["motorcycle", "Motorcycles"], ["scooter", "Scooters"]])}
      </form>
      <div class="fsheet-foot"><button class="btn btn-ghost" type="button" id="fclear">Clear</button><button class="btn btn-primary" type="button" id="fapply">Show bikes</button></div>
    </div>
  </div>
  <div class="filters-bar"><p class="count" id="count" aria-live="polite"></p><button class="btn btn-ghost btn-sm" type="button" id="reset">Clear filters</button></div>
  <h2 class="sr-only">Bikes</h2><div class="grid" id="list"></div>
  <h2 class="mini-h">Browse by brand and model</h2><p class="chip-links">${seo.pages.map((p) => `<a class="chip-link" href="${p.slug}.html">${esc(p.label)}</a>`).join("")}</p>
</section>`;
mountLayout({ active: "buy.html" });
wireWish();
const form = qs<HTMLFormElement>("#f");
const params = new URLSearchParams(location.search);
let all: Bike[] = [];

function apply() {
  const fd = new FormData(form);
  const v = (k: string) => (fd.get(k) as string) || "";
  let list = all.filter((b) => {
    if (v("brand") && b.brand !== v("brand")) return false;
    if (v("cc")) { const [a, z] = v("cc").split("-").map(Number); if (b.cc < a || b.cc > z) return false; }
    if (v("year") && b.year < +v("year")) return false;
    if (v("km") && b.km > +v("km")) return false; // unknown km (0) stays in
    if (v("body") && b.body !== v("body")) return false;
    return true;
  });
  const s = v("sort") || "new";
  list = list.sort((a, b) => (s === "new" ? b.year - a.year : s === "old" ? a.year - b.year : s === "km" ? (a.km || 1e9) - (b.km || 1e9) : b.cc - a.cc));
  const label = `${list.length} bike${list.length === 1 ? "" : "s"}`;
  qs("#count").textContent = label;
  qs("#fapply").textContent = list.length ? `Show ${label}` : "No matches";
  const active = ["brand", "cc", "year", "km", "body"].filter((k) => v(k)).length;
  const badge = qs("#fbadge");
  badge.hidden = !active;
  badge.textContent = String(active);
  qs("#list").innerHTML = list.length ? list.map((b, i) => card(b, i < 2)).join("") : `<div class="empty">No bikes match these filters. <a href="tel:+919791867693">Call us</a> — new bikes arrive every week.</div>`;
  const q = new URLSearchParams();
  for (const [k, val] of fd.entries()) if (val) q.set(k, String(val));
  history.replaceState(null, "", q.toString() ? `?${q}` : location.pathname);
}
getBikes().then(({ bikes }) => {
  all = bikes;
  const brands = [...new Set(bikes.map((b) => b.brand))].sort();
  qs('[data-g="brand"] .chips').insertAdjacentHTML("beforeend", brands.map((b) => chip("brand", [b, b])).join(""));
  for (const [k, val] of params) {
    const el = form.elements.namedItem(k) as RadioNodeList | HTMLSelectElement | null;
    if (el) el.value = val;
  }
  apply();
});
form.addEventListener("change", apply);
qs("#sort").addEventListener("change", apply);
const clear = () => { form.reset(); apply(); };
qs("#reset").addEventListener("click", clear);
qs("#fclear").addEventListener("click", clear);

// bottom sheet (phones)
const fs = qs("#fsheet");
const fopen = qs<HTMLButtonElement>("#fopen");
const mobile = matchMedia("(max-width: 899px)");
const setOpen = (v: boolean) => {
  fs.classList.toggle("open", v);
  fopen.setAttribute("aria-expanded", String(v));
  document.documentElement.classList.toggle("no-scroll", v);
  const panel = qs(".fsheet-panel");
  if (v) { panel.setAttribute("aria-modal", "true"); panel.querySelector<HTMLElement>("input:checked")?.focus({ preventScroll: true }); }
  else { panel.removeAttribute("aria-modal"); fopen.focus({ preventScroll: true }); }
  syncInert();
};
const syncInert = () => { fs.inert = mobile.matches && !fs.classList.contains("open"); };
mobile.addEventListener("change", () => { if (!mobile.matches && fs.classList.contains("open")) setOpen(false); syncInert(); });
syncInert();
fopen.addEventListener("click", () => setOpen(true));
qs("#fclose").addEventListener("click", () => setOpen(false));
qs("#fapply").addEventListener("click", () => { setOpen(false); qs("#list").scrollIntoView({ block: "start" }); });
fs.addEventListener("click", (e) => { if (e.target === fs) setOpen(false); });
document.addEventListener("keydown", (e) => e.key === "Escape" && fs.classList.contains("open") && setOpen(false));
swipeToClose(qs(".fsheet-panel"), () => setOpen(false));
