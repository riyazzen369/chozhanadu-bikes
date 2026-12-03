import "../styles/base.css";
import "../styles/pages.css";
import { mountLayout } from "../lib/layout";
import { getBikes, bikeTitle } from "../lib/data";
import { card, wireWish } from "../lib/card";
import { BRAND, telHref } from "../config";
import { esc } from "../lib/format";

/** Brand / model search landing page. The static shell (h1, intro, links) is written by scripts/gen-pages.mjs;
 *  this fills in the live stock for that brand or model. */
const d = document.body.dataset;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
mountLayout({ active: "buy.html" });
wireWish();
getBikes().then(({ bikes }) => {
  const list = bikes.filter((b) => norm(b.brand) === norm(d.seoBrand ?? "") && (!d.model || norm(b.model).includes(d.model)) && b.status !== "hidden");
  document.getElementById("count")!.textContent = `${list.length} bike${list.length === 1 ? "" : "s"} in stock`;
  document.getElementById("list")!.innerHTML = list.length
    ? list.map((b, i) => card(b, i < 2)).join("")
    : `<div class="empty">No ${esc(d.label ?? "")} in the showroom right now. New bikes arrive often: <a href="${telHref(BRAND.phones[0])}">call us</a> or see <a href="buy.html">all bikes</a>.</div>`;
  if (list.length) {
    const ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org", "@type": "ItemList", name: document.querySelector("h1")?.textContent,
      itemListElement: list.map((b, i) => ({ "@type": "ListItem", position: i + 1, name: bikeTitle(b), url: new URL(`bike.html?id=${encodeURIComponent(b.id)}`, location.href).href })),
    });
    document.head.append(ld);
  }
});
