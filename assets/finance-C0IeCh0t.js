import{C as e,S as t,n,v as r,x as i}from"./layout-Aby1nPS7.js";/* empty css              */import{n as a,t as o}from"./emi-DPiGvDGw.js";import{a as s,t as c}from"./forms-D2t6ObpW.js";document.getElementById(`main`).innerHTML=`<section class="wrap page-hero"><span class="eyebrow">Finance</span><h1>Down payment & EMI</h1><p>Most of our bikes can be bought with a down payment. Use the calculator for a rough idea, then call us for the actual options on the bike you like.</p></section>
<section class="wrap svc-grid">
  ${o(`emi`,12e4)}
  <div class="panel"><h2>Ask about finance</h2><form id="fin">
    <label class="field"><span>Bike you're interested in</span><input name="bike" maxlength="80"></label>
    <label class="field"><span>Down payment you have in mind (optional)</span><input name="down_payment" type="text" inputmode="numeric" pattern="[0-9,₹ ]*" enterkeyhint="done" placeholder="e.g. 30,000" maxlength="12"></label>
    ${c()}<button class="btn btn-primary btn-block" type="submit">Request a call back</button></form>
    <p class="muted" style="font-size:.85rem;margin-top:10px">Or call <a href="${e(i.phones[0])}">${t(i.phones[0])}</a>.</p>
  </div>
</section>`,n({active:`finance.html`}),a(`emi`),s(r(`#fin`),`finance`);