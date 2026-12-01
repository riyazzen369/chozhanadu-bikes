import "../styles/base.css";
import "../styles/pages.css";
import { BRAND, fmtPhone } from "../config";
import { mountLayout } from "../lib/layout";
const p = fmtPhone(BRAND.phones[0]);
const qa: [string, string][] = [
  ["Why don't you show prices online?", `Prices change quickly with demand and condition. Call ${p} or send an enquiry on any bike and we'll tell you the price and down-payment options.`],
  ["Can I buy a bike with a down payment?", "Yes, ask us about down-payment and EMI options for the bike you like. Final terms depend on the lender."],
  ["Can I see and ride the bike before buying?", "Yes. Book a visit from the bike's page or call us, and bring your driving licence for a test ride."],
  ["Do you buy bikes?", "Yes, use the Sell your bike page to tell us about it and book a time to bring it in."],
  ["Is the bike on the website still available?", "Listings on this preview are samples based on recent posts. Always call to confirm availability."],
  ["Where are you located?", "Trichy — see the Visit us page and call before you come."],
];
document.getElementById("main")!.innerHTML = `<section class="wrap page-hero"><span class="eyebrow">FAQ</span><h1>Questions</h1></section><section class="wrap faq" style="max-width:820px">${qa.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>`;
mountLayout({ active: "faq.html" });
