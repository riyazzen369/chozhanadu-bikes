import "../styles/base.css";
import "../styles/pages.css";
import { BRAND } from "../config";
import { mountLayout } from "../lib/layout";
document.getElementById("main")!.innerHTML = `<section class="wrap page-hero" style="display:grid;gap:24px;align-items:center;grid-template-columns:minmax(0,1fr)">
  <img src="${BRAND.logoLarge}" alt="${BRAND.logoAlt}" width="220" height="220" style="border-radius:50%;width:180px;height:auto">
  <div><span class="eyebrow">About us</span><h1>${BRAND.name}</h1>
  <p>A second-hand bike showroom in ${BRAND.city}, especially for elite bikes — KTM RCs and Dukes, Yamaha R15s and MT-15s, Royal Enfields and more.</p>
  <p>Bikes at an affordable price, in excellent condition. <b>${BRAND.trustLine}</b></p>
  <p class="muted">Sales & Service, all under one roof.</p>
  <p><a class="btn btn-primary" href="buy.html">See the bikes</a> <a class="btn btn-ghost" href="${BRAND.instagram}" target="_blank" rel="noopener">Instagram</a></p></div>
</section>`;
mountLayout({ active: "about.html" });
