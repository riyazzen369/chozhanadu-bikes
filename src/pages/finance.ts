import "../styles/base.css";
import "../styles/pages.css";
import { BRAND, telHref, fmtPhone } from "../config";
import { mountLayout } from "../lib/layout";
import { emiWidget, wireEmi } from "../lib/emi";
import { contactFields, wireForm } from "../lib/forms";
import { qs } from "../lib/format";
document.getElementById("main")!.innerHTML = `<section class="wrap page-hero"><span class="eyebrow">Finance</span><h1>Down payment & EMI</h1><p>Most of our bikes can be bought with a down payment. Use the calculator for a rough idea, then call us for the actual options on the bike you like.</p></section>
<section class="wrap svc-grid">
  ${emiWidget("emi", 120000)}
  <div class="panel"><h2>Ask about finance</h2><form id="fin">
    <label class="field"><span>Bike you're interested in</span><input name="bike" maxlength="80"></label>
    <label class="field"><span>Down payment you have in mind (optional)</span><input name="down_payment" type="text" inputmode="numeric" pattern="[0-9,₹ ]*" enterkeyhint="done" placeholder="e.g. 30,000" maxlength="12"></label>
    ${contactFields()}<button class="btn btn-primary btn-block" type="submit">Request a call back</button></form>
    <p class="muted" style="font-size:.85rem;margin-top:10px">Or call <a href="${telHref(BRAND.phones[0])}">${fmtPhone(BRAND.phones[0])}</a>.</p>
  </div>
</section>`;
mountLayout({ active: "finance.html" });
wireEmi("emi");
wireForm(qs<HTMLFormElement>("#fin"), "finance");
