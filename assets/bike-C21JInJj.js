import{C as e,S as t,_ as n,a as r,c as i,i as a,m as o,n as s,t as c,v as l,x as u,y as d}from"./layout-BdAJUWDu.js";/* empty css              */import{i as f,n as p,r as m,t as h}from"./data-EjdcMILv.js";import{i as g,n as _,r as v,t as y}from"./card-BTOHHTHV.js";import{a as b,n as x,r as S,t as C}from"./forms-LZ6J9Zxh.js";import{n as w,t as T}from"./emi-B7ydY5FI.js";var E=document.getElementById(`main`),D=new URLSearchParams(location.search).get(`id`)||``;s({active:`buy.html`}),g(),p(D).then(async s=>{if(!s){E.innerHTML=`<section class="wrap page-hero"><h1>Bike not found</h1><p>It may have been sold. <a href="buy.html">See all bikes</a>.</p></section>`;return}let p=h(s);document.title=`${p} — ${u.name}`;let g=a(`Hi ${u.name}, I'm interested in the ${p} (${location.href}). Is it available?`);E.innerHTML=`<section class="wrap detail">
    <div>
      <nav class="crumbs muted" aria-label="Breadcrumb"><a href="buy.html">← All bikes</a><span aria-hidden="true">/</span><span>${o(s.brand)}</span></nav>
      <div class="gallery">
        <div class="gallery-track" tabindex="0" aria-label="Photos of ${o(p)}">${s.images.map((e,t)=>`<img src="${f(e,1080)}" srcset="${f(e,600)} 600w, ${f(e,1080)} 1080w" sizes="(min-width: 960px) 58vw, 100vw" width="1080" height="1080" alt="${o(p)} photo ${t+1}" ${t?`loading="lazy"`:`fetchpriority="high"`} decoding="async">`).join(``)}</div>
        <span class="gallery-count" aria-hidden="true"><b>1</b> / ${s.images.length}</span>
        <div class="gallery-dots">${s.images.map((e,t)=>`<button aria-label="Photo ${t+1}" aria-current="${t===0}"></button>`).join(``)}</div>
        <div class="thumbs">${s.images.map((e,t)=>`<button aria-label="Show photo ${t+1}" aria-current="${t===0}"><img src="${f(e,600)}" alt="" loading="lazy"></button>`).join(``)}</div>
      </div>
    </div>
    <div class="detail-side">
      ${s.is_demo?`<p class="note">Sample listing based on a recent post — call to confirm it's still available.</p>`:``}
      <p class="card-brand" style="margin-top:12px">${o(s.brand)}</p>
      <h1 style="font-size:clamp(2rem,6vw,3rem)">${o(s.model)} ${s.variant?`<span class="muted">${o(s.variant)}</span>`:``}</h1>
      <p style="font-size:1.25rem;margin:0 0 4px"><b>${v(s)}</b></p>
      <p class="muted">Ask us about down-payment options on this bike.</p>
      <dl class="specs">
        <div><dt>Model year</dt><dd>${s.year}</dd></div>
        <div><dt>Km driven</dt><dd>${_(s)}</dd></div>
        <div><dt>Owner</dt><dd>${n(s.owners)}</dd></div>
        <div><dt>Engine</dt><dd>${s.cc} cc · ${o(s.fuel)}</dd></div>
        <div><dt>Location</dt><dd>${o(s.city)}</dd></div>
        <div><dt>Status</dt><dd style="text-transform:capitalize">${o(s.status)}</dd></div>
      </dl>
      ${s.highlights.length?`<ul class="hl">${s.highlights.map(e=>`<li>${o(e)}</li>`).join(``)}</ul>`:``}
      <div class="cta-stack">
        <div class="cta-row"><a class="btn btn-primary" href="${e(u.phones[0])}">Call ${t(u.phones[0])}</a><a class="btn btn-wa" href="${g}" target="_blank" rel="noopener">${c.wa} WhatsApp</a></div>
        <div class="cta-row"><button class="btn btn-chrome" data-open="visit">Book a visit / test ride</button><button class="btn btn-ghost" data-open="price">Ask price & down payment</button></div>
        <button class="btn btn-ghost wish-toggle" aria-pressed="${r(s.id)}">${r(s.id)?`♥ Saved to wishlist`:`♡ Save to wishlist`}</button>
      </div>
      <p class="muted" style="font-size:.85rem;margin-top:12px">Also call ${t(u.phones[1])}.</p>
    </div>
  </section>
  <section class="wrap" id="enquire" style="margin-top:32px;scroll-margin-top:80px">
    <div class="svc-grid">
      <div class="panel"><h2>Enquire about this bike</h2><form id="enq" data-slot="slot">${C()}<label class="field"><span>Message (optional)</span><textarea name="message" maxlength="500" placeholder="Is it available? Best price? Down payment?"></textarea></label><button class="btn btn-primary btn-block" type="submit">Send enquiry</button></form></div>
      ${T(`emi`)}
    </div>
  </section>
  <section class="wrap section"><h2>More bikes</h2><div class="grid" id="more"></div></section>
  <div class="sticky-cta"><a class="btn btn-ghost btn-sm" href="${e(u.phones[0])}">${c.phone}<span>Call</span></a><a class="btn btn-wa btn-sm" href="${g}" target="_blank" rel="noopener">${c.wa}<span>WhatsApp</span></a><button class="btn btn-chrome btn-sm" data-open="visit">Book visit</button></div>`;let D=l(`.gallery-track`),O=d(`.gallery-dots button`),k=d(`.thumbs button`),A=e=>D.scrollTo({left:e*D.clientWidth,behavior:matchMedia(`(prefers-reduced-motion: reduce)`).matches?`auto`:`smooth`});[...O,...k].forEach((e,t)=>e.addEventListener(`click`,()=>A(t%s.images.length)));let j=l(`.gallery-count b`),M=0,N=0;D.addEventListener(`scroll`,()=>{N||=requestAnimationFrame(()=>{N=0;let e=Math.round(D.scrollLeft/D.clientWidth);e!==M&&(M=e,j.textContent=String(e+1),O.forEach((t,n)=>t.setAttribute(`aria-current`,String(e===n))),k.forEach((t,n)=>t.setAttribute(`aria-current`,String(e===n))))})},{passive:!0}),D.addEventListener(`keydown`,e=>{e.key===`ArrowRight`&&A(Math.min(M+1,s.images.length-1)),e.key===`ArrowLeft`&&A(Math.max(M-1,0))}),b(l(`#enq`),`enquiry`,()=>({bike_id:s.id,bike:p})),w(`emi`),d(`[data-open]`).forEach(e=>e.addEventListener(`click`,()=>{let t=e.dataset.open===`visit`?`test_ride`:`finance`,{el:n}=x(t===`test_ride`?`Book a visit / test ride`:`Ask price & down payment`,`<p class="muted">${o(p)}</p><form data-slot="slot">${C()}${t===`test_ride`?S():`<label class="field"><span>Down payment you have in mind (optional)</span><input name="down_payment" type="text" inputmode="numeric" pattern="[0-9,₹ ]*" enterkeyhint="done" placeholder="e.g. 30,000" maxlength="12"></label>`}<p class="muted" style="font-size:.85rem">We'll call you to confirm${t===`test_ride`?` the time`:``}. Bring your driving licence for a test ride.</p><button class="btn btn-primary btn-block" type="submit">${t===`test_ride`?`Request visit`:`Request call back`}</button></form>`);b(n.querySelector(`form`),t,()=>({bike_id:s.id,bike:p}))}));let P=l(`.wish-toggle`);P.addEventListener(`click`,async()=>{let e=await i(s.id);P.setAttribute(`aria-pressed`,String(e)),P.textContent=e?`♥ Saved to wishlist`:`♡ Save to wishlist`});let{bikes:F}=await m();l(`#more`).innerHTML=F.filter(e=>e.id!==s.id).sort((e,t)=>+(t.brand===s.brand)-(e.brand===s.brand)).slice(0,3).map(e=>y(e)).join(``),location.hash===`#enquire`?l(`#enquire`).scrollIntoView():s.images.length>1&&D.setAttribute(`aria-roledescription`,`carousel`)});