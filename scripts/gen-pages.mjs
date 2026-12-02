// Generates the static HTML shells for each page (content is rendered by src/pages/*.ts).
import { writeFileSync } from "node:fs";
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
for (const [file, title, desc, entry] of pages) {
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
<link rel="icon" type="image/png" href="./favicon-64.png">
<link rel="apple-touch-icon" href="./apple-touch-icon.png">
${["home", "buy", "bike", "wishlist", "sell", "service", "finance", "login", "admin"].includes(entry) ? '<link rel="preconnect" href="https://yswtqtranjfpkpxmioyq.supabase.co" crossorigin>' : ""}
${entry === "home" ? '<link rel="preload" as="fetch" crossorigin type="image/avif" fetchpriority="high" href="./film/p/000.avif" media="(max-aspect-ratio: 1/1)">\n<link rel="preload" as="fetch" crossorigin type="image/avif" fetchpriority="high" href="./film/l/000.avif" media="(min-aspect-ratio: 1/1)">' : ""}
</head>
<body data-page="${entry}">
<a class="skip" href="#main">Skip to content</a>
<main id="main"></main>
<script type="module" src="./src/pages/${entry}.ts"></script>
</body>
</html>
`);
}
console.log("pages:", pages.length);
