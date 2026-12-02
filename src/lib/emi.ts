import { BRAND } from "../config";
import { emi, rupees, qs } from "./format";

/** Indicative EMI calculator. Price is typed by the user (shop prices are on request). */
export function emiWidget(id: string, price = 100000): string {
  const f = BRAND.finance;
  return `<div class="panel" id="${id}">
    <h3>EMI calculator <small class="muted" style="text-transform:none;font-family:var(--body);font-weight:400">(indicative)</small></h3>
    <label class="field"><span>Bike price (₹)</span><input type="number" inputmode="numeric" enterkeyhint="done" min="10000" step="1000" value="${price}" data-k="price"></label>
    <label class="field"><span>Down payment: <b data-o="down"></b></span><input type="range" min="0" max="90" step="5" value="30" data-k="down" aria-label="Down payment percent"></label>
    <label class="field"><span>Interest rate: <b data-o="rate"></b></span><input type="range" min="${f.minRate}" max="${f.maxRate}" step="0.5" value="${f.rate}" data-k="rate" aria-label="Interest rate"></label>
    <label class="field"><span>Tenure</span><select data-k="tenure">${f.tenures.map((t) => `<option value="${t}"${t === 24 ? " selected" : ""}>${t} months</option>`).join("")}</select></label>
    <p class="muted" style="margin:0">Estimated monthly EMI</p>
    <p class="emi-out" data-o="emi" aria-live="polite"></p>
    <p class="muted" style="font-size:.85rem">Loan amount <span data-o="loan"></span>. Illustration only — actual down payment, rate and approval depend on the lender. Ask us for current options.</p>
  </div>`;
}
export function wireEmi(id: string) {
  const root = qs(`#${id}`);
  const g = (k: string) => root.querySelector<HTMLInputElement>(`[data-k="${k}"]`)!;
  const o = (k: string) => root.querySelector<HTMLElement>(`[data-o="${k}"]`)!;
  const calc = () => {
    const price = Math.max(0, +g("price").value || 0);
    const down = (price * +g("down").value) / 100;
    const loan = price - down;
    o("down").textContent = `${g("down").value}% (${rupees(down)})`;
    o("rate").textContent = `${g("rate").value}% p.a.`;
    o("loan").textContent = rupees(loan);
    o("emi").textContent = `${rupees(emi(loan, +g("rate").value, +g("tenure").value))}/mo`;
  };
  root.addEventListener("input", calc);
  calc();
}
