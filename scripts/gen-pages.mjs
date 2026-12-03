// Generates the static HTML shells for each page (content is rendered by src/pages/*.ts).
import { writeFileSync, readFileSync } from "node:fs";
const seo = JSON.parse(readFileSync("src/lib/seo-pages.json", "utf8")).pages;
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const SITE = "https://riyazzen369.github.io/chozhanadu-bikes/";
const pages = [
  ["index", "Chozhanadu Bikes — Pre-owned sport & Royal Enfield bikes in Trichy", "Chozhanadu Bikes, Trichy: second-hand KTM, Yamaha, Bajaj and Royal Enfield bikes. Sales & Service. Call 9791867693.", "home"],
  ["buy", "Buy a used bike in Trichy — Chozhanadu Bikes", "Browse pre-owned bikes at Chozhanadu Bikes, Trichy. Filter by brand, year, km and engine size.", "buy"],
  ["bike", "Bike details — Chozhanadu Bikes", "Photos, details and enquiry for a pre-owned bike at Chozhanadu Bikes, Trichy.", "bike"],
  ["sell", "Sell your bike — Chozhanadu Bikes, Trichy", "Tell us about your bike and book a time to bring it in. Chozhanadu Bikes, Trichy.", "sell"],
  ["service", "Bike service & more — Chozhanadu Bikes, Trichy", "Book a bike service slot or ask about exchange, finance and paperwork at Chozhanadu Bikes.", "service"],
  ["finance", "Finance & EMI calculator — Chozhanadu Bikes", "Work out an indicative EMI and ask about down-payment options at Chozhanadu Bikes, Trichy.", "finance"],
  ["locations", "Visit us — Chozhanadu Bikes, Trichy", "Find Chozhanadu Bikes in Trichy. Call 9791867693 or 9003868484.", "locations"],
  ["about", "About — Chozhanadu Bikes, Trichy", "Chozhanadu Bikes: a pre-owned bike showroom in Trichy for elite bikes. Trust is our priority.", "about"],
  ["faq", "FAQ — Chozhanadu Bikes", "Answers to common questions about buying and selling bikes at Chozhanadu Bikes.", "faq"],
  ["login", "Sign in — Chozhanadu Bikes", "Sign in to save bikes to your wishlist.", "login"],
  ["wishlist", "Wishlist — Chozhanadu Bikes", "Bikes you saved at Chozhanadu Bikes.", "wishlist"],
  ["admin", "Admin — Chozhanadu Bikes", "Staff dashboard.", "admin"],
  ["404", "Page not found — Chozhanadu Bikes", "This page does not exist.", "notfound"],
];
// search landing pages (brand and model): static, crawlable shells; the bike list is filled in by src/pages/landing.ts
for (const p of seo) pages.push([p.slug, p.title, p.desc, "landing", p]);
const related = (cur) => seo.filter((x) => x.slug !== cur.slug && (x.brand === cur.brand || x.kind === "brand")).map((x) => `<a class="chip-link" href="${x.slug}.html">${esc(x.label)}</a>`).join("");
const landingMain = (p) => `<main id="main"><section class="wrap page-hero"><nav class="crumbs" aria-label="Breadcrumb"><a href="./">Home</a> / <a href="buy.html">Buy</a> / <span>${esc(p.label)}</span></nav><h1>${esc(p.h1)}</h1><p>${esc(p.intro)}</p></section><section class="wrap"><p class="note">Stock changes often. Call or message to confirm a bike is still available. Prices on request.</p><p class="count" id="count" aria-live="polite"></p><h2 class="sr-only">Bikes</h2><div class="grid" id="list"></div><h2 class="mini-h">More used bikes in Trichy</h2><p class="chip-links">${related(p)}<a class="chip-link" href="buy.html">All bikes</a></p></section></main>`;
for (const [file, title, desc, entry, extra] of pages) {
  const url = SITE + (file === "index" ? "" : file + ".html");
  const noindex = ["admin", "login", "wishlist", "404"].includes(file);
  writeFileSync(`${file}.html`, `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#050505">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${SITE}og.jpg">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary_large_image">
${extra ? `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Home", SITE], ["Buy", SITE + "buy.html"], [extra.label, url]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) })}</script>` : ""}
<link rel="icon" type="image/png" href="./favicon-64.png">
<link rel="apple-touch-icon" href="./apple-touch-icon.png">
${["home", "buy", "landing", "bike", "wishlist", "sell", "service", "finance", "login", "admin"].includes(entry) ? '<link rel="preconnect" href="https://yswtqtranjfpkpxmioyq.supabase.co" crossorigin>' : ""}
</head>
<body data-page="${entry}"${extra ? ` data-seo-brand="${esc(extra.brand)}" data-model="${extra.model ?? ""}" data-label="${esc(extra.label)}"` : ""}>
<a class="skip" href="#main">Skip to content</a>
${extra ? landingMain(extra) : '<main id="main"></main>'}
<script type="module" src="./src/pages/${entry}.ts"></script>
</body>
</html>
`);
}
const urls = [...pages.filter(([f]) => !["admin", "login", "wishlist", "404", "bike"].includes(f)).map(([f]) => SITE + (f === "index" ? "" : f + ".html"))];
const sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...urls.map((u) => `  <url><loc>${u}</loc></url>`), "</urlset>", ""];
writeFileSync("public/sitemap.xml", sm.join("\n"));
console.log("pages:", pages.length, "sitemap urls:", urls.length);
