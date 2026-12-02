import "../styles/base.css";
import "../styles/pages.css";
import { BRAND, telHref, fmtPhone } from "../config";
import { mountLayout } from "../lib/layout";
import { contactFields, slotPicker, wireForm, type Kind } from "../lib/forms";
import { esc, qsa } from "../lib/format";

const kindOf: Record<string, Kind> = { service: "service", finance: "finance", exchange: "exchange", rto: "rto", insurance: "insurance" };
document.getElementById("main")!.innerHTML = `<section class="wrap page-hero"><span class="eyebrow">Sales & Service</span><h1>Service & more</h1><p>Book a service slot or ask us about anything else your bike needs. Call <a href="${telHref(BRAND.phones[0])}">${fmtPhone(BRAND.phones[0])}</a>.</p></section>
<section class="wrap svc-grid">
${BRAND.services.map((s) => `<article class="panel svc" id="${s.id}">
  <h2>${esc(s.title)}${s.confirmed ? "" : `<span class="pill">To be confirmed</span>`}</h2>
  <p class="muted">${esc(s.text)}</p>
  <form data-kind="${s.id}" data-slot="slot">
    ${s.id === "service" ? `<label class="field"><span>Bike (brand & model)</span><input name="bike" required maxlength="60"></label><label class="field"><span>What do you need?</span><select name="service_type"><option>General service</option><option>Repair / issue</option><option>Pre-ride check</option><option>Other</option></select></label>${slotPicker()}` : ""}
    ${s.id === "exchange" ? `<label class="field"><span>Your current bike (brand, model, year)</span><input name="current_bike" required maxlength="80"></label><label class="field"><span>Bike you're interested in (optional)</span><input name="wanted_bike" maxlength="80"></label>` : ""}
    ${s.id === "rto" || s.id === "insurance" ? `<label class="field"><span>Bike & registration (optional)</span><input name="bike" maxlength="60"></label>` : ""}
    ${s.id === "finance" ? `<label class="field"><span>Bike you're interested in</span><input name="bike" maxlength="80"></label><label class="field"><span>Down payment you have in mind (optional)</span><input name="down_payment" type="text" inputmode="numeric" pattern="[0-9,₹ ]*" enterkeyhint="done" placeholder="e.g. 30,000" maxlength="12"></label>` : ""}
    ${contactFields()}
    <button class="btn ${s.id === "service" ? "btn-primary" : "btn-ghost"} btn-block" type="submit">${s.id === "service" ? "Book service" : "Request a call back"}</button>
  </form>
</article>`).join("")}
</section>`;
mountLayout({ active: "service.html" });
qsa<HTMLFormElement>("form[data-kind]").forEach((f) => wireForm(f, kindOf[f.dataset.kind!] ?? "contact"));
if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
