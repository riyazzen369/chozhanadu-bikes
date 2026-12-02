import{C as e,S as t,m as n,n as r,x as i,y as a}from"./layout-DLruUGa9.js";/* empty css              */import{a as o,r as s,t as c}from"./forms-ByfA5s7l.js";var l={service:`service`,finance:`finance`,exchange:`exchange`,rto:`rto`,insurance:`insurance`};document.getElementById(`main`).innerHTML=`<section class="wrap page-hero"><span class="eyebrow">Sales & Service</span><h1>Service & more</h1><p>Book a service slot or ask us about anything else your bike needs. Call <a href="${e(i.phones[0])}">${t(i.phones[0])}</a>.</p></section>
<section class="wrap svc-grid">
${i.services.map(e=>`<article class="panel svc" id="${e.id}">
  <h2>${n(e.title)}${e.confirmed?``:`<span class="pill">To be confirmed</span>`}</h2>
  <p class="muted">${n(e.text)}</p>
  <form data-kind="${e.id}" data-slot="slot">
    ${e.id===`service`?`<label class="field"><span>Bike (brand & model)</span><input name="bike" required maxlength="60"></label><label class="field"><span>What do you need?</span><select name="service_type"><option>General service</option><option>Repair / issue</option><option>Pre-ride check</option><option>Other</option></select></label>${s()}`:``}
    ${e.id===`exchange`?`<label class="field"><span>Your current bike (brand, model, year)</span><input name="current_bike" required maxlength="80"></label><label class="field"><span>Bike you're interested in (optional)</span><input name="wanted_bike" maxlength="80"></label>`:``}
    ${e.id===`rto`||e.id===`insurance`?`<label class="field"><span>Bike & registration (optional)</span><input name="bike" maxlength="60"></label>`:``}
    ${e.id===`finance`?`<label class="field"><span>Bike you're interested in</span><input name="bike" maxlength="80"></label><label class="field"><span>Down payment you have in mind (optional)</span><input name="down_payment" type="text" inputmode="numeric" pattern="[0-9,₹ ]*" enterkeyhint="done" placeholder="e.g. 30,000" maxlength="12"></label>`:``}
    ${c()}
    <button class="btn ${e.id===`service`?`btn-primary`:`btn-ghost`} btn-block" type="submit">${e.id===`service`?`Book service`:`Request a call back`}</button>
  </form>
</article>`).join(``)}
</section>`,r({active:`service.html`}),a(`form[data-kind]`).forEach(e=>o(e,l[e.dataset.kind]??`contact`)),location.hash&&document.querySelector(location.hash)?.scrollIntoView();