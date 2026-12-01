import "../styles/base.css";
import "../styles/pages.css";
import { mountLayout } from "../lib/layout";
import { getBikes } from "../lib/data";
import { card, wireWish } from "../lib/card";
import { esc, qs } from "../lib/format";
import type { Bike } from "../lib/types";

const main = document.getElementById("main")!;
main.innerHTML = `<section class="wrap page-hero"><span class="eyebrow">Buy a bike</span><h1>Pre-owned bikes</h1><p>Sport, naked and Royal Enfield bikes in Trichy. Prices on request — call or enquire on any bike.</p></section>
<section class="wrap">
  <p class="note">Sample listings based on recent Instagram posts. Availability and details to be confirmed with the showroom.</p>
  <details class="filter-box" open><summary>Filters <span aria-hidden="true">▾</span></summary>
  <form class="filters" id="f" aria-label="Filter bikes">
    <label class="field"><span>Brand</span><select name="brand"><option value="">All brands</option></select></label>
    <label class="field"><span>Engine</span><select name="cc"><option value="">Any cc</option><option value="0-160">Up to 160 cc</option><option value="161-250">161–250 cc</option><option value="251-450">251–450 cc</option><option value="451-2000">450 cc +</option></select></label>
    <label class="field"><span>Year from</span><select name="year"><option value="">Any year</option>${[2024, 2022, 2020, 2018, 2015].map((y) => `<option value="${y}">${y} or newer</option>`).join("")}</select></label>
    <label class="field"><span>Km driven</span><select name="km"><option value="">Any km</option><option value="10000">Under 10,000</option><option value="20000">Under 20,000</option><option value="30000">Under 30,000</option></select></label>
    <label class="field"><span>Type</span><select name="body"><option value="">All types</option><option value="motorcycle">Motorcycles</option><option value="scooter">Scooters</option></select></label>
    <label class="field"><span>Sort</span><select name="sort"><option value="new">Newest model year</option><option value="old">Oldest model year</option><option value="km">Lowest km</option><option value="cc">Engine size</option></select></label>
  </form></details>
  <div class="filters-bar"><p class="count" id="count" aria-live="polite"></p><button class="btn btn-ghost btn-sm" type="button" id="reset">Clear filters</button></div>
  <h2 class="sr-only">Bikes</h2><div class="grid" id="list"></div>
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
  qs("#count").textContent = `${list.length} bike${list.length === 1 ? "" : "s"}`;
  qs("#list").innerHTML = list.length ? list.map((b, i) => card(b, i < 2)).join("") : `<div class="empty">No bikes match these filters. <a href="tel:+919791867693">Call us</a> — new bikes arrive every week.</div>`;
  const q = new URLSearchParams();
  for (const [k, val] of fd.entries()) if (val) q.set(k, String(val));
  history.replaceState(null, "", q.toString() ? `?${q}` : location.pathname);
}
getBikes().then(({ bikes }) => {
  all = bikes;
  const brands = [...new Set(bikes.map((b) => b.brand))].sort();
  const sel = form.elements.namedItem("brand") as HTMLSelectElement;
  sel.insertAdjacentHTML("beforeend", brands.map((b) => `<option>${esc(b)}</option>`).join(""));
  for (const [k, val] of params) { const el = form.elements.namedItem(k) as HTMLSelectElement | null; if (el) el.value = val; }
  if (matchMedia("(max-width: 899px)").matches && ![...params.keys()].length) (form.closest("details") as HTMLDetailsElement).open = false;
  apply();
});
form.addEventListener("change", apply);
qs("#reset").addEventListener("click", () => { form.reset(); apply(); });
