import type { Bike } from "./types";
import { bikeTitle, img } from "./data";
import { esc, kms, lakhs, ownerLabel, emi } from "./format";
import { BRAND } from "../config";
import { has, toggle } from "./wishlist";
import { icon } from "./layout";

export function card(b: Bike, eager = false): string {
  const base = b.images[0];
  const m = emi(b.price * (1 - BRAND.finance.downPct / 100), BRAND.finance.rate, 36);
  return `<article class="card${b.status !== "available" ? " is-" + b.status : ""}">
    <a class="card-link" href="bike.html?id=${encodeURIComponent(b.id)}" aria-label="${esc(bikeTitle(b))}">
      <div class="card-img">
        ${base ? `<img src="${img(base, 640)}" srcset="${img(base, 640)} 640w, ${img(base, 1200)} 1200w" sizes="(min-width: 1100px) 360px, (min-width: 700px) 45vw, 92vw" width="640" height="480" alt="${esc(bikeTitle(b))} (representative photo)" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">` : ""}
        ${b.status !== "available" ? `<span class="tag tag-status">${b.status}</span>` : ""}
        ${b.is_demo ? `<span class="tag tag-demo">Demo</span>` : ""}
      </div>
      <div class="card-body">
        <h3>${esc(b.year)} ${esc(b.brand)} <span>${esc(b.model)}</span></h3>
        <p class="spec-line">${kms(b.km)} · ${b.cc} cc · ${ownerLabel(b.owners)} · ${esc(b.city)}</p>
        <div class="price-row"><b>${lakhs(b.price)}</b><small>EMI from ₹${Math.round(m).toLocaleString("en-IN")}/mo*</small></div>
        ${b.inspection?.score ? `<p class="insp"><span class="dot"></span>Inspected · ${b.inspection.score}/10</p>` : ""}
      </div>
    </a>
    <button class="wish-btn${has(b.id) ? " on" : ""}" data-wish="${esc(b.id)}" aria-pressed="${has(b.id)}" aria-label="Save ${esc(bikeTitle(b))} to wishlist">${icon.heart}</button>
  </article>`;
}

export function wireWish(root: ParentNode = document) {
  root.addEventListener("click", async (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-wish]");
    if (!btn) return;
    e.preventDefault();
    const on = await toggle(btn.dataset.wish!);
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-pressed", String(on));
  });
}
