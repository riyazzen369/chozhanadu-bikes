import{b as e,p as t,v as n,x as r}from"./layout-o4NVeUXY.js";function i(e,t=1e5){let n=r.finance;return`<div class="panel" id="${e}">
    <h3>EMI calculator <small class="muted" style="text-transform:none;font-family:var(--body);font-weight:400">(indicative)</small></h3>
    <label class="field"><span>Bike price (₹)</span><input type="number" inputmode="numeric" min="10000" step="1000" value="${t}" data-k="price"></label>
    <label class="field"><span>Down payment: <b data-o="down"></b></span><input type="range" min="0" max="90" step="5" value="30" data-k="down" aria-label="Down payment percent"></label>
    <label class="field"><span>Interest rate: <b data-o="rate"></b></span><input type="range" min="${n.minRate}" max="${n.maxRate}" step="0.5" value="${n.rate}" data-k="rate" aria-label="Interest rate"></label>
    <label class="field"><span>Tenure</span><select data-k="tenure">${n.tenures.map(e=>`<option value="${e}"${e===24?` selected`:``}>${e} months</option>`).join(``)}</select></label>
    <p class="muted" style="margin:0">Estimated monthly EMI</p>
    <p class="emi-out" data-o="emi" aria-live="polite"></p>
    <p class="muted" style="font-size:.85rem">Loan amount <span data-o="loan"></span>. Illustration only — actual down payment, rate and approval depend on the lender. Ask us for current options.</p>
  </div>`}function a(r){let i=n(`#${r}`),a=e=>i.querySelector(`[data-k="${e}"]`),o=e=>i.querySelector(`[data-o="${e}"]`),s=()=>{let n=Math.max(0,+a(`price`).value||0),r=n*+a(`down`).value/100,i=n-r;o(`down`).textContent=`${a(`down`).value}% (${e(r)})`,o(`rate`).textContent=`${a(`rate`).value}% p.a.`,o(`loan`).textContent=e(i),o(`emi`).textContent=`${e(t(i,+a(`rate`).value,+a(`tenure`).value))}/mo`};i.addEventListener(`input`,s),s()}export{a as n,i as t};