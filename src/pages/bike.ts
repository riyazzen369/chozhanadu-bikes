import "../styles/base.css";
import "../styles/pages.css";
import { BRAND, telHref, fmtPhone } from "../config";
import { mountLayout, waLink, icon } from "../lib/layout";
import { getBike, getBikes, bikeTitle, img, pic } from "../lib/data";
import { card, wireWish, kmLabel, priceLabel } from "../lib/card";
import { esc, ownerLabel, qs, qsa } from "../lib/format";
import { contactFields, slotPicker, wireForm, sheet } from "../lib/forms";
import { emiWidget, wireEmi } from "../lib/emi";
import { has, toggle } from "../lib/wishlist";
import { bikeAge, insuranceValidity, photoLabel, reasons } from "../lib/insights";
import { toast } from "../lib/layout";

const main = document.getElementById("main")!;
const id = new URLSearchParams(location.search).get("id") || "";
mountLayout({ active: "buy.html" });
wireWish();

getBike(id).then(async (b) => {
  if (!b) {
    main.innerHTML = `<section class="wrap page-hero"><h1>Bike not found</h1><p>It may have been sold. <a href="buy.html">See all bikes</a>.</p></section>`;
    return;
  }
  const t = bikeTitle(b);
  document.title = `${t} — ${BRAND.name}`;
  const wa = waLink(`Hi ${BRAND.name}, I'm interested in the ${t} (${location.href}). Is it available?`);
  const why = reasons(b);
  const ins = insuranceValidity(b);
  const age = bikeAge(b);
  main.innerHTML = `<nav class="tabs" aria-label="On this page"><div class="wrap"><a href="#overview" aria-current="true">Overview</a><a href="#details">Details</a><a href="#finance">Finance</a><a href="#enquire">Enquire</a><a href="#more-bikes">More bikes</a></div></nav>
  <section class="wrap detail tab-target" id="overview">
    <div>
      <nav class="crumbs muted" aria-label="Breadcrumb"><a href="buy.html">← All bikes</a><span aria-hidden="true">/</span><span>${esc(b.brand)}</span></nav>
      <div class="gallery">
        <div class="gallery-track" tabindex="0" aria-label="Photos of ${esc(t)}">${b.images.map((im, i) => pic(im, "(min-width: 960px) 58vw, 100vw", `width="1080" height="1080" alt="${esc(t)} photo ${i + 1}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async"`)).join("")}</div>
        <span class="gallery-count" aria-hidden="true"><b>1</b> / ${b.images.length}</span>
        <span class="photo-label" aria-live="polite">${esc(photoLabel(b, 0))}</span>
        <div class="gallery-dots">${b.images.map((_, i) => `<button aria-label="Photo ${i + 1}" aria-current="${i === 0}"></button>`).join("")}</div>
        <div class="thumbs">${b.images.map((im, i) => `<button aria-label="Show photo ${i + 1}: ${esc(photoLabel(b, i))}" aria-current="${i === 0}"><img src="${img(im, 600)}" alt="" loading="lazy"><span class="thumb-cap">${esc(photoLabel(b, i))}</span></button>`).join("")}</div>
      </div>
    </div>
    <div class="detail-side">
      ${b.is_demo ? `<p class="note">Sample listing based on a recent post — call to confirm it's still available.</p>` : ""}
      <p class="card-brand" style="margin-top:12px">${esc(b.brand)}</p>
      <h1 style="font-size:clamp(2rem,6vw,3rem)">${esc(b.model)} ${b.variant ? `<span class="muted">${esc(b.variant)}</span>` : ""}</h1>
      <p style="font-size:1.25rem;margin:0 0 4px"><b>${priceLabel(b)}</b></p>
      <p class="muted">Ask us about down-payment options on this bike.</p>
      ${why.length ? `<h2 class="mini-h">Why this bike</h2><ul class="reasons">${why.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>` : ""}
      <h2 class="mini-h tab-target" id="details">Bike details</h2>
      <dl class="specs">
        <div><dt>Model year</dt><dd>${b.year}${age ? ` <small class="muted">· ${age} yr old</small>` : ""}</dd></div>
        <div><dt>Km driven</dt><dd>${kmLabel(b)}</dd></div>
        <div><dt>Owner</dt><dd>${ownerLabel(b.owners)}</dd></div>
        <div><dt>Engine</dt><dd>${b.cc} cc · ${esc(b.fuel)}</dd></div>
        <div><dt>Colour</dt><dd>${b.color ? esc(b.color) : `<span class="muted">Ask us</span>`}</dd></div>
        <div><dt>Registration (RTO)</dt><dd>${b.rto ? esc(b.rto) : `<span class="muted">Ask us</span>`}</dd></div>
        <div><dt>Insurance</dt><dd>${ins ? `Valid till ${ins}` : `<span class="muted">Ask us</span>`}</dd></div>
        <div><dt>Location</dt><dd>${esc(b.city)}</dd></div>
        <div><dt>Status</dt><dd style="text-transform:capitalize">${esc(b.status)}</dd></div>
      </dl>
      ${b.highlights.length ? `<ul class="hl">${b.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>` : ""}
      <div class="cta-stack">
        <div class="cta-row"><a class="btn btn-primary" href="${telHref(BRAND.phones[0])}">Call ${fmtPhone(BRAND.phones[0])}</a><a class="btn btn-wa" href="${wa}" target="_blank" rel="noopener">${icon.wa} WhatsApp</a></div>
        <div class="cta-row"><button class="btn btn-chrome" data-open="visit">Book a visit / test ride</button><button class="btn btn-ghost" data-open="price">Ask price & down payment</button></div>
        <div class="cta-row"><button class="btn btn-ghost wish-toggle" aria-pressed="${has(b.id)}">${has(b.id) ? "♥ Saved to wishlist" : "♡ Save to wishlist"}</button><button class="btn btn-ghost" data-share type="button">Share this bike</button></div>
      </div>
      <p class="muted" style="font-size:.85rem;margin-top:12px">Also call ${fmtPhone(BRAND.phones[1])}.</p>
    </div>
  </section>
  <section class="wrap tab-target" id="enquire" style="margin-top:32px">
    <div class="svc-grid">
      <div class="panel"><h2>Enquire about this bike</h2><form id="enq" data-slot="slot">${contactFields()}<label class="field"><span>Message (optional)</span><textarea name="message" maxlength="500" placeholder="Is it available? Best price? Down payment?"></textarea></label><button class="btn btn-primary btn-block" type="submit">Send enquiry</button></form></div>
      <div id="finance" class="tab-target">${emiWidget("emi")}</div>
    </div>
  </section>
  <section class="wrap section tab-target" id="more-bikes"><h2>More bikes</h2><div class="grid" id="more"></div></section>
  <div class="sticky-cta"><a class="btn btn-ghost btn-sm" href="${telHref(BRAND.phones[0])}">${icon.phone}<span>Call</span></a><a class="btn btn-wa btn-sm" href="${wa}" target="_blank" rel="noopener">${icon.wa}<span>WhatsApp</span></a><button class="btn btn-chrome btn-sm" data-open="visit">Book visit</button></div>`;

  // gallery
  const track = qs(".gallery-track");
  const dots = qsa<HTMLButtonElement>(".gallery-dots button");
  const thumbs = qsa<HTMLButtonElement>(".thumbs button");
  const go = (i: number) => track.scrollTo({ left: i * track.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  [...dots, ...thumbs].forEach((d, i) => d.addEventListener("click", () => go(i % b.images.length)));
  const count = qs(".gallery-count b");
  const cap = qs(".photo-label");
  let cur = 0, raf = 0;
  track.addEventListener("scroll", () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const i = Math.round(track.scrollLeft / track.clientWidth);
      if (i === cur) return;
      cur = i;
      count.textContent = String(i + 1);
      cap.textContent = photoLabel(b, i);
      dots.forEach((d, j) => d.setAttribute("aria-current", String(i === j)));
      thumbs.forEach((d, j) => d.setAttribute("aria-current", String(i === j)));
    });
  }, { passive: true });
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") go(Math.min(cur + 1, b.images.length - 1));
    if (e.key === "ArrowLeft") go(Math.max(cur - 1, 0));
  });

  wireForm(qs<HTMLFormElement>("#enq"), "enquiry", () => ({ bike_id: b.id, bike: t }));
  wireEmi("emi");
  qsa("[data-open]").forEach((btn) => btn.addEventListener("click", () => {
    const kind = btn.dataset.open === "visit" ? "test_ride" : "finance";
    const title = kind === "test_ride" ? "Book a visit / test ride" : "Ask price & down payment";
    const { el } = sheet(title, `<p class="muted">${esc(t)}</p><form data-slot="slot">${contactFields()}${kind === "test_ride" ? slotPicker() : `<label class="field"><span>Down payment you have in mind (optional)</span><input name="down_payment" type="text" inputmode="numeric" pattern="[0-9,₹ ]*" enterkeyhint="done" placeholder="e.g. 30,000" maxlength="12"></label>`}<p class="muted" style="font-size:.85rem">We'll call you to confirm${kind === "test_ride" ? " the time" : ""}. Bring your driving licence for a test ride.</p><button class="btn btn-primary btn-block" type="submit">${kind === "test_ride" ? "Request visit" : "Request call back"}</button></form>`);
    wireForm(el.querySelector("form")!, kind, () => ({ bike_id: b.id, bike: t }));
  }));
  const wt = qs<HTMLButtonElement>(".wish-toggle");
  wt.addEventListener("click", async () => {
    const on = await toggle(b.id);
    wt.setAttribute("aria-pressed", String(on));
    wt.textContent = on ? "♥ Saved to wishlist" : "♡ Save to wishlist";
  });
  // share: native share sheet on phones, WhatsApp share link elsewhere
  qs<HTMLButtonElement>("[data-share]").addEventListener("click", async () => {
    const text = `${t} at ${BRAND.name}, Trichy`;
    if (navigator.share) { try { await navigator.share({ title: t, text, url: location.href }); } catch { /* dismissed */ } return; }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${location.href}`)}`, "_blank", "noopener");
    toast("Opening WhatsApp");
  });
  // "On this page" tabs follow the section in view
  const tabLinks = qsa<HTMLAnchorElement>(".tabs a");
  const targets = tabLinks.map((a) => document.querySelector(a.getAttribute("href")!)).filter(Boolean) as Element[];
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) tabLinks.forEach((a) => a.setAttribute("aria-current", String(a.getAttribute("href") === "#" + e.target.id)));
    }, { rootMargin: "-35% 0px -60% 0px" });
    targets.forEach((el) => spy.observe(el));
  }
  // structured data so search engines can read the listing (no price is published)
  const ld = document.createElement("script");
  ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "Product", name: t, brand: { "@type": "Brand", name: b.brand }, model: b.model, productionDate: String(b.year), image: b.images.map((im) => new URL(img(im, 1080), location.href).href), ...(b.km > 0 ? { mileageFromOdometer: { "@type": "QuantitativeValue", value: b.km, unitCode: "KMT" } } : {}), category: "Used motorcycle", itemCondition: "https://schema.org/UsedCondition" });
  document.head.appendChild(ld);
  const { bikes } = await getBikes();
  qs("#more").innerHTML = bikes.filter((x) => x.id !== b.id).sort((x, y) => (y.brand === b.brand ? 1 : 0) - (x.brand === b.brand ? 1 : 0)).slice(0, 3).map((x) => card(x)).join("");
  if (location.hash === "#enquire") qs("#enquire").scrollIntoView();
  else if (b.images.length > 1) track.setAttribute("aria-roledescription", "carousel");
});
