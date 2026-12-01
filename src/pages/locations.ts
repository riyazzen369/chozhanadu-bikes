import "../styles/base.css";
import "../styles/pages.css";
import { BRAND, telHref, fmtPhone } from "../config";
import { mountLayout, waLink } from "../lib/layout";
import { esc } from "../lib/format";
document.getElementById("main")!.innerHTML = `<section class="wrap page-hero"><span class="eyebrow">Visit us</span><h1>Find the showroom</h1><p>Come see the bikes in person. Call before you come so we can keep the bike ready.</p></section>
<section class="wrap svc-grid">${BRAND.showrooms.map((s) => `<article class="panel">
  <h2>${esc(s.name)}</h2>
  <p>${esc(s.address)}${s.addressConfirmed ? "" : ` <span class="pill">Address to be confirmed</span>`}</p>
  <p class="muted">${s.hours ? esc(s.hours) : "Opening hours: please call to check."}</p>
  <div class="cta-stack">${BRAND.phones.map((p) => `<a class="btn btn-primary" href="${telHref(p)}">Call ${fmtPhone(p)}</a>`).join("")}
  <a class="btn btn-wa" href="${waLink()}" target="_blank" rel="noopener">WhatsApp</a>
  <a class="btn btn-ghost" href="${s.map}" target="_blank" rel="noopener">Open in Google Maps</a></div>
</article>`).join("")}
<article class="panel"><h2>Follow the stock</h2><p class="muted">New arrivals go up on Instagram and YouTube first.</p><div class="cta-stack"><a class="btn btn-chrome" href="${BRAND.instagram}" target="_blank" rel="noopener">Instagram @chozhanadu_bikes_trichy</a><a class="btn btn-ghost" href="${BRAND.youtube}" target="_blank" rel="noopener">YouTube</a></div></article>
</section>`;
mountLayout({ active: "locations.html" });
