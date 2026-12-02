import{C as e,S as t,_ as n,a as r,c as i,i as a,m as o,n as s,t as c,v as l,x as u,y as d}from"./layout-Bl8gqYZF.js";/* empty css              */import{a as f,i as p,n as m,r as h,t as g}from"./data-D5Y8L2WQ.js";import{i as _,n as v,r as y,t as b}from"./card-DTyjix91.js";import{a as x,n as S,r as C,t as w}from"./forms-D_My-blj.js";import{n as T,t as E}from"./emi-BkXif4mF.js";var D=document.getElementById(`main`),O=new URLSearchParams(location.search).get(`id`)||``;s({active:`buy.html`}),_(),m(O).then(async s=>{if(!s){D.innerHTML=`<section class="wrap page-hero"><h1>Bike not found</h1><p>It may have been sold. <a href="buy.html">See all bikes</a>.</p></section>`;return}let m=g(s);document.title=`${m} — ${u.name}`;let _=a(`Hi ${u.name}, I'm interested in the ${m} (${location.href}). Is it available?`);D.innerHTML=`<section class="wrap detail">
    <div>
      <nav class="crumbs muted" aria-label="Breadcrumb"><a href="buy.html">← All bikes</a><span aria-hidden="true">/</span><span>${o(s.brand)}</span></nav>
      <div class="gallery">
        <div class="gallery-track" tabindex="0" aria-label="Photos of ${o(m)}">${s.images.map((e,t)=>f(e,`(min-width: 960px) 58vw, 100vw`,`width="1080" height="1080" alt="${o(m)} photo ${t+1}" ${t?`loading="lazy"`:`fetchpriority="high"`} decoding="async"`)).join(``)}</div>
        <span class="gallery-count" aria-hidden="true"><b>1</b> / ${s.images.length}</span>
        <div class="gallery-dots">${s.images.map((e,t)=>`<button aria-label="Photo ${t+1}" aria-current="${t===0}"></button>`).join(``)}</div>
        <div class="thumbs">${s.images.map((e,t)=>`<button aria-label="Show photo ${t+1}" aria-current="${t===0}"><img src="${p(e,600)}" alt="" loading="lazy"></button>`).join(``)}</div>
      </div>
    </div>
    <div class="detail-side">
      ${s.is_demo?`<p class="note">Sample listing based on a recent post — call to confirm it's still available.</p>`:``}
      <p class="card-brand" style="margin-top:12px">${o(s.brand)}</p>
      <h1 style="font-size:clamp(2rem,6vw,3rem)">${o(s.model)} ${s.variant?`<span class="muted">${o(s.variant)}</span>`:``}</h1>
      <p style="font-size:1.25rem;margin:0 0 4px"><b>${y(s)}</b></p>
      <p class="muted">Ask us about down-payment options on this bike.</p>
      <dl class="specs">
        <div><dt>Model year</dt><dd>${s.year}</dd></div>
        <div><dt>Km driven</dt><dd>${v(s)}</dd></div>
        <div><dt>Owner</dt><dd>${n(s.owners)}</dd></div>
        <div><dt>Engine</dt><dd>${s.cc} cc · ${o(s.fuel)}</dd></div>
        <div><dt>Location</dt><dd>${o(s.city)}</dd></div>
        <div><dt>Status</dt><dd style="text-transform:capitalize">${o(s.status)}</dd></div>
      </dl>
      ${s.highlights.length?`<ul class="hl">${s.highlights.map(e=>`<li>${o(e)}</li>`).join(``)}</ul>`:``}
      <div class="cta-stack">
        <div class="cta-row"><a class="btn btn-primary" href="${e(u.phones[0])}">Call ${t(u.phones[0])}</a><a class="btn btn-wa" href="${_}" target="_blank" rel="noopener">${c.wa} WhatsApp</a></div>
        <div class="cta-row"><button class="btn btn-chrome" data-open="visit">Book a visit / test ride</button><button class="btn btn-ghost" data-open="price">Ask price & down payment</button></div>
        <button class="btn btn-ghost wish-toggle" aria-pressed="${r(s.id)}">${r(s.id)?`♥ Saved to wishlist`:`♡ Save to wishlist`}</button>
      </div>
      <p class="muted" style="font-size:.85rem;margin-top:12px">Also call ${t(u.phones[1])}.</p>
    </div>
  </section>
  <section class="wrap" id="enquire" style="margin-top:32px;scroll-margin-top:80px">
    <div class="svc-grid">
      <div class="panel"><h2>Enquire about this bike</h2><form id="enq" data-slot="slot">${w()}<label class="field"><span>Message (optional)</span><textarea name="message" maxlength="500" placeholder="Is it available? Best price? Down payment?"></textarea></label><button class="btn btn-primary btn-block" type="submit">Send enquiry</button></form></div>
      ${E(`emi`)}
    </div>
  </section>
  <section class="wrap section"><h2>More bikes</h2><div class="grid" id="more"></div></section>
  <div class="sticky-cta"><a class="btn btn-ghost btn-sm" href="${e(u.phones[0])}">${c.phone}<span>Call</span></a><a class="btn btn-wa btn-sm" href="${_}" target="_blank" rel="noopener">${c.wa}<span>WhatsApp</span></a><button class="btn btn-chrome btn-sm" data-open="visit">Book visit</button></div>`;let O=l(`.gallery-track`),k=d(`.gallery-dots button`),A=d(`.thumbs button`),j=e=>O.scrollTo({left:e*O.clientWidth,behavior:matchMedia(`(prefers-reduced-motion: reduce)`).matches?`auto`:`smooth`});[...k,...A].forEach((e,t)=>e.addEventListener(`click`,()=>j(t%s.images.length)));let M=l(`.gallery-count b`),N=0,P=0;O.addEventListener(`scroll`,()=>{P||=requestAnimationFrame(()=>{P=0;let e=Math.round(O.scrollLeft/O.clientWidth);e!==N&&(N=e,M.textContent=String(e+1),k.forEach((t,n)=>t.setAttribute(`aria-current`,String(e===n))),A.forEach((t,n)=>t.setAttribute(`aria-current`,String(e===n))))})},{passive:!0}),O.addEventListener(`keydown`,e=>{e.key===`ArrowRight`&&j(Math.min(N+1,s.images.length-1)),e.key===`ArrowLeft`&&j(Math.max(N-1,0))}),x(l(`#enq`),`enquiry`,()=>({bike_id:s.id,bike:m})),T(`emi`),d(`[data-open]`).forEach(e=>e.addEventListener(`click`,()=>{let t=e.dataset.open===`visit`?`test_ride`:`finance`,{el:n}=S(t===`test_ride`?`Book a visit / test ride`:`Ask price & down payment`,`<p class="muted">${o(m)}</p><form data-slot="slot">${w()}${t===`test_ride`?C():`<label class="field"><span>Down payment you have in mind (optional)</span><input name="down_payment" type="text" inputmode="numeric" pattern="[0-9,₹ ]*" enterkeyhint="done" placeholder="e.g. 30,000" maxlength="12"></label>`}<p class="muted" style="font-size:.85rem">We'll call you to confirm${t===`test_ride`?` the time`:``}. Bring your driving licence for a test ride.</p><button class="btn btn-primary btn-block" type="submit">${t===`test_ride`?`Request visit`:`Request call back`}</button></form>`);x(n.querySelector(`form`),t,()=>({bike_id:s.id,bike:m}))}));let F=l(`.wish-toggle`);F.addEventListener(`click`,async()=>{let e=await i(s.id);F.setAttribute(`aria-pressed`,String(e)),F.textContent=e?`♥ Saved to wishlist`:`♡ Save to wishlist`});let{bikes:I}=await h();l(`#more`).innerHTML=I.filter(e=>e.id!==s.id).sort((e,t)=>+(t.brand===s.brand)-(e.brand===s.brand)).slice(0,3).map(e=>b(e)).join(``),location.hash===`#enquire`?l(`#enquire`).scrollIntoView():s.images.length>1&&O.setAttribute(`aria-roledescription`,`carousel`)});