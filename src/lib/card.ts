import type { Bike } from "./types";
import { bikeTitle, img } from "./data";
import { esc, kms, lakhs, ownerLabel } from "./format";
import { BRAND, telHref } from "../config";
import { has, toggle } from "./wishlist";
import { icon } from "./layout";

export const kmLabel = (b: Bike) => (b.km > 0 ? kms(b.km) : "Low km");
export const priceLabel = (b: Bike) => (BRAND.showPrices && b.price > 0 ? lakhs(b.price) : "Call for price");

export function card(b: Bike, eager = false): string {
  const base = b.images[0];
  return `<article class="card${b.status !== "available" ? " is-" + b.status : ""}">
    <a class="card-link" href="bike.html?id=${encodeURIComponent(b.id)}" aria-label="${esc(bikeTitle(b))}">
      <div class="card-img">
        ${base ? `<img src="${img(base, 600)}" srcset="${img(base, 600)} 600w, ${img(base, 1080)} 1080w" sizes="(min-width: 1100px) 340px, (min-width: 700px) 45vw, 92vw" width="600" height="600" alt="${esc(bikeTitle(b))}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">` : ""}
        ${b.status !== "available" ? `<span class="tag tag-status">${esc(b.status)}</span>` : ""}
        ${b.is_demo ? `<span class="tag tag-demo">Sample</span>` : ""}
      </div>
      <div class="card-body">
        <p class="card-brand">${esc(b.brand)}</p>
        <h3>${esc(b.model)}${b.variant ? ` <span>${esc(b.variant)}</span>` : ""}</h3>
        <p class="spec-line">${b.year} · ${kmLabel(b)} · ${ownerLabel(b.owners)} · ${b.cc} cc</p>
        <p class="price-row"><b>${priceLabel(b)}</b></p>
      </div>
    </a>
    <div class="card-actions">
      <a class="btn btn-sm btn-ghost" href="${telHref(BRAND.phones[0])}">Call</a>
      <a class="btn btn-sm btn-primary" href="bike.html?id=${encodeURIComponent(b.id)}#enquire">Enquire</a>
    </div>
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
