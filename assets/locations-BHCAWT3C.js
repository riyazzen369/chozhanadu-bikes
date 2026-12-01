import{C as e,S as t,i as n,m as r,n as i,x as a}from"./layout-Djedxk7x.js";/* empty css              */document.getElementById(`main`).innerHTML=`<section class="wrap page-hero"><span class="eyebrow">Visit us</span><h1>Find the showroom</h1><p>Come see the bikes in person. Call before you come so we can keep the bike ready.</p></section>
<section class="wrap svc-grid">${a.showrooms.map(i=>`<article class="panel">
  <h2>${r(i.name)}</h2>
  <p>${r(i.address)}${i.addressConfirmed?``:` <span class="pill">Address to be confirmed</span>`}</p>
  <p class="muted">${i.hours?r(i.hours):`Opening hours: please call to check.`}</p>
  <div class="cta-stack">${a.phones.map(n=>`<a class="btn btn-primary" href="${e(n)}">Call ${t(n)}</a>`).join(``)}
  <a class="btn btn-wa" href="${n()}" target="_blank" rel="noopener">WhatsApp</a>
  <a class="btn btn-ghost" href="${i.map}" target="_blank" rel="noopener">Open in Google Maps</a></div>
</article>`).join(``)}
<article class="panel"><h2>Follow the stock</h2><p class="muted">New arrivals go up on Instagram and YouTube first.</p><div class="cta-stack"><a class="btn btn-chrome" href="${a.instagram}" target="_blank" rel="noopener">Instagram @chozhanadu_bikes_trichy</a><a class="btn btn-ghost" href="${a.youtube}" target="_blank" rel="noopener">YouTube</a></div></article>
</section>`,i({active:`locations.html`});