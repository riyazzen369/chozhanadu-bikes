import{C as e,S as t,_ as n,a as r,c as i,i as a,m as o,n as s,r as c,t as l,v as u,x as d,y as f}from"./layout-Aby1nPS7.js";/* empty css              */import{a as p,i as m,n as h,r as g,t as _}from"./data-CbmDwgVv.js";import{a as v,c as y,i as b,n as x,o as S,r as C,s as w,t as T}from"./card-CQieTPM6.js";import{a as E,n as D,r as O,t as k}from"./forms-D2t6ObpW.js";import{n as A,t as j}from"./emi-DPiGvDGw.js";var M=document.getElementById(`main`),N=new URLSearchParams(location.search).get(`id`)||``;s({active:`buy.html`}),b(),h(N).then(async s=>{if(!s){M.innerHTML=`<section class="wrap page-hero"><h1>Bike not found</h1><p>It may have been sold. <a href="buy.html">See all bikes</a>.</p></section>`;return}let h=_(s);document.title=`${h} — ${d.name}`;let b=a(`Hi ${d.name}, I'm interested in the ${h} (${location.href}). Is it available?`),N=y(s),P=S(s),F=v(s);M.innerHTML=`<nav class="tabs" aria-label="On this page"><div class="wrap"><a href="#overview" aria-current="true">Overview</a><a href="#details">Details</a><a href="#finance">Finance</a><a href="#enquire">Enquire</a><a href="#more-bikes">More bikes</a></div></nav>
  <section class="wrap detail tab-target" id="overview">
    <div>
      <nav class="crumbs muted" aria-label="Breadcrumb"><a href="buy.html">← All bikes</a><span aria-hidden="true">/</span><span>${o(s.brand)}</span></nav>
      <div class="gallery">
        <div class="gallery-track" tabindex="0" aria-label="Photos of ${o(h)}">${s.images.map((e,t)=>p(e,`(min-width: 960px) 58vw, 100vw`,`width="1080" height="1080" alt="${o(h)} photo ${t+1}" ${t?`loading="lazy"`:`fetchpriority="high"`} decoding="async"`)).join(``)}</div>
        <span class="gallery-count" aria-hidden="true"><b>1</b> / ${s.images.length}</span>
        <span class="photo-label" aria-live="polite">${o(w(s,0))}</span>
        <div class="gallery-dots">${s.images.map((e,t)=>`<button aria-label="Photo ${t+1}" aria-current="${t===0}"></button>`).join(``)}</div>
        <div class="thumbs">${s.images.map((e,t)=>`<button aria-label="Show photo ${t+1}: ${o(w(s,t))}" aria-current="${t===0}"><img src="${m(e,600)}" alt="" loading="lazy"><span class="thumb-cap">${o(w(s,t))}</span></button>`).join(``)}</div>
      </div>
    </div>
    <div class="detail-side">
      ${s.is_demo?`<p class="note">Sample listing based on a recent post — call to confirm it's still available.</p>`:``}
      <p class="card-brand" style="margin-top:12px">${o(s.brand)}</p>
      <h1 style="font-size:clamp(2rem,6vw,3rem)">${o(s.model)} ${s.variant?`<span class="muted">${o(s.variant)}</span>`:``}</h1>
      <p style="font-size:1.25rem;margin:0 0 4px"><b>${C(s)}</b></p>
      <p class="muted">Ask us about down-payment options on this bike.</p>
      ${N.length?`<h2 class="mini-h">Why this bike</h2><ul class="reasons">${N.map(e=>`<li>${o(e)}</li>`).join(``)}</ul>`:``}
      <h2 class="mini-h tab-target" id="details">Bike details</h2>
      <dl class="specs">
        <div><dt>Model year</dt><dd>${s.year}${F?` <small class="muted">· ${F} yr old</small>`:``}</dd></div>
        <div><dt>Km driven</dt><dd>${x(s)}</dd></div>
        <div><dt>Owner</dt><dd>${n(s.owners)}</dd></div>
        <div><dt>Engine</dt><dd>${s.cc} cc · ${o(s.fuel)}</dd></div>
        <div><dt>Colour</dt><dd>${s.color?o(s.color):`<span class="muted">Ask us</span>`}</dd></div>
        <div><dt>Registration (RTO)</dt><dd>${s.rto?o(s.rto):`<span class="muted">Ask us</span>`}</dd></div>
        <div><dt>Insurance</dt><dd>${P?`Valid till ${P}`:`<span class="muted">Ask us</span>`}</dd></div>
        <div><dt>Location</dt><dd>${o(s.city)}</dd></div>
        <div><dt>Status</dt><dd style="text-transform:capitalize">${o(s.status)}</dd></div>
      </dl>
      ${s.highlights.length?`<ul class="hl">${s.highlights.map(e=>`<li>${o(e)}</li>`).join(``)}</ul>`:``}
      <div class="cta-stack">
        <div class="cta-row"><a class="btn btn-primary" href="${e(d.phones[0])}">Call ${t(d.phones[0])}</a><a class="btn btn-wa" href="${b}" target="_blank" rel="noopener">${l.wa} WhatsApp</a></div>
        <div class="cta-row"><button class="btn btn-chrome" data-open="visit">Book a visit / test ride</button><button class="btn btn-ghost" data-open="price">Ask price & down payment</button></div>
        <div class="cta-row"><button class="btn btn-ghost wish-toggle" aria-pressed="${r(s.id)}">${r(s.id)?`♥ Saved to wishlist`:`♡ Save to wishlist`}</button><button class="btn btn-ghost" data-share type="button">Share this bike</button></div>
      </div>
      <p class="muted" style="font-size:.85rem;margin-top:12px">Also call ${t(d.phones[1])}.</p>
    </div>
  </section>
  <section class="wrap tab-target" id="enquire" style="margin-top:32px">
    <div class="svc-grid">
      <div class="panel"><h2>Enquire about this bike</h2><form id="enq" data-slot="slot">${k()}<label class="field"><span>Message (optional)</span><textarea name="message" maxlength="500" placeholder="Is it available? Best price? Down payment?"></textarea></label><button class="btn btn-primary btn-block" type="submit">Send enquiry</button></form></div>
      <div id="finance" class="tab-target">${j(`emi`)}</div>
    </div>
  </section>
  <section class="wrap section tab-target" id="more-bikes"><h2>More bikes</h2><div class="grid" id="more"></div></section>
  <div class="sticky-cta"><a class="btn btn-ghost btn-sm" href="${e(d.phones[0])}">${l.phone}<span>Call</span></a><a class="btn btn-wa btn-sm" href="${b}" target="_blank" rel="noopener">${l.wa}<span>WhatsApp</span></a><button class="btn btn-chrome btn-sm" data-open="visit">Book visit</button></div>`;let I=u(`.gallery-track`),L=f(`.gallery-dots button`),R=f(`.thumbs button`),z=e=>I.scrollTo({left:e*I.clientWidth,behavior:matchMedia(`(prefers-reduced-motion: reduce)`).matches?`auto`:`smooth`});[...L,...R].forEach((e,t)=>e.addEventListener(`click`,()=>z(t%s.images.length)));let B=u(`.gallery-count b`),V=u(`.photo-label`),H=0,U=0;I.addEventListener(`scroll`,()=>{U||=requestAnimationFrame(()=>{U=0;let e=Math.round(I.scrollLeft/I.clientWidth);e!==H&&(H=e,B.textContent=String(e+1),V.textContent=w(s,e),L.forEach((t,n)=>t.setAttribute(`aria-current`,String(e===n))),R.forEach((t,n)=>t.setAttribute(`aria-current`,String(e===n))))})},{passive:!0}),I.addEventListener(`keydown`,e=>{e.key===`ArrowRight`&&z(Math.min(H+1,s.images.length-1)),e.key===`ArrowLeft`&&z(Math.max(H-1,0))}),E(u(`#enq`),`enquiry`,()=>({bike_id:s.id,bike:h})),A(`emi`),f(`[data-open]`).forEach(e=>e.addEventListener(`click`,()=>{let t=e.dataset.open===`visit`?`test_ride`:`finance`,{el:n}=D(t===`test_ride`?`Book a visit / test ride`:`Ask price & down payment`,`<p class="muted">${o(h)}</p><form data-slot="slot">${k()}${t===`test_ride`?O():`<label class="field"><span>Down payment you have in mind (optional)</span><input name="down_payment" type="text" inputmode="numeric" pattern="[0-9,₹ ]*" enterkeyhint="done" placeholder="e.g. 30,000" maxlength="12"></label>`}<p class="muted" style="font-size:.85rem">We'll call you to confirm${t===`test_ride`?` the time`:``}. Bring your driving licence for a test ride.</p><button class="btn btn-primary btn-block" type="submit">${t===`test_ride`?`Request visit`:`Request call back`}</button></form>`);E(n.querySelector(`form`),t,()=>({bike_id:s.id,bike:h}))}));let W=u(`.wish-toggle`);W.addEventListener(`click`,async()=>{let e=await i(s.id);W.setAttribute(`aria-pressed`,String(e)),W.textContent=e?`♥ Saved to wishlist`:`♡ Save to wishlist`}),u(`[data-share]`).addEventListener(`click`,async()=>{let e=`${h} at ${d.name}, Trichy`;if(navigator.share)try{await navigator.share({title:h,text:e,url:location.href})}catch{}else window.open(`https://wa.me/?text=${encodeURIComponent(`${e} ${location.href}`)}`,`_blank`,`noopener`),c(`Opening WhatsApp`)});let G=f(`.tabs a`),K=G.map(e=>document.querySelector(e.getAttribute(`href`))).filter(Boolean);if(`IntersectionObserver`in window){let e=new IntersectionObserver(e=>{for(let t of e)t.isIntersecting&&G.forEach(e=>e.setAttribute(`aria-current`,String(e.getAttribute(`href`)===`#`+t.target.id)))},{rootMargin:`-35% 0px -60% 0px`});K.forEach(t=>e.observe(t))}let q=document.createElement(`script`);q.type=`application/ld+json`,q.textContent=JSON.stringify({"@context":`https://schema.org`,"@type":`Product`,name:h,brand:{"@type":`Brand`,name:s.brand},model:s.model,productionDate:String(s.year),image:s.images.map(e=>new URL(m(e,1080),location.href).href),...s.km>0?{mileageFromOdometer:{"@type":`QuantitativeValue`,value:s.km,unitCode:`KMT`}}:{},category:`Used motorcycle`,itemCondition:`https://schema.org/UsedCondition`}),document.head.appendChild(q);let{bikes:J}=await g();u(`#more`).innerHTML=J.filter(e=>e.id!==s.id).sort((e,t)=>+(t.brand===s.brand)-(e.brand===s.brand)).slice(0,3).map(e=>T(e)).join(``),location.hash===`#enquire`?u(`#enquire`).scrollIntoView():s.images.length>1&&I.setAttribute(`aria-roledescription`,`carousel`)});