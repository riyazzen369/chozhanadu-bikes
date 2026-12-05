import{a as e,t}from"./data-CbmDwgVv.js";import{C as n,_ as r,a as i,c as a,g as o,h as s,m as c,t as l,x as u}from"./layout-Aby1nPS7.js";var d={"re-himalayan-411-2021":[`Front three-quarter`,`Exhaust and side panel close-up`,`Front wheel and tank close-up`],"re-interceptor-650-2022":[`Front three-quarter`,`Low front view`,`Tail, shock and silencer`],"bajaj-ns200-2019":[`Front three-quarter`,`Side view`,`Front wheel and fork close-up`],"ktm-rc200-2018-a":[`Front three-quarter`,`Front fairing and wheel close-up`],"ktm-rc200-2018-b":[`Front three-quarter`,`Fairing and front wheel close-up`,`Rear three-quarter`],"ktm-rc200-2021":[`Rear three-quarter`,`Front fairing close-up`,`Rear wheel and shock close-up`],"ktm-rc200-bs6-2021":[`Fairing and tank close-up`,`Front three-quarter`]},f=(e,t)=>e.inspection?.labels?.[t]||d[e.id]?.[t]||`Photo ${t+1}`,p=()=>new Date,m=e=>Math.max(0,p().getFullYear()-e.year),h=e=>{let t=new Date(e);return isNaN(+t)?null:t.toLocaleDateString(`en-IN`,{month:`short`,year:`numeric`})};function g(e){if(!e.insurance_valid_till)return null;let t=new Date(e.insurance_valid_till);return!isNaN(+t)&&+t>=+p()?h(e.insurance_valid_till):null}function _(e){let t=[];e.owners===1&&t.push(`Single owner`);let n=m(e);if(e.km>0&&n>=1){let r=e.km/n;r<=6e3&&t.push(`Lightly used: about ${s(Math.round(r/100)*100)} a year`)}n<=3&&t.push(`Recent model (${e.year})`);let r=g(e);return r&&t.push(`Insurance valid till ${r}`),t.slice(0,3)}var v=e=>e.km>0?s(e.km):`Low km`,y=e=>u.showPrices&&e.price>0?o(e.price):`Call for price`;function b(a,o=!1){let s=a.images[0];return`<article class="card${a.status===`available`?``:` is-`+a.status}">
    <a class="card-link" href="bike.html?id=${encodeURIComponent(a.id)}">
      <div class="card-img">
        ${s?e(s,`(min-width: 1100px) 340px, (min-width: 700px) 45vw, 92vw`,`width="600" height="600" alt="" ${o?`fetchpriority="high"`:`loading="lazy"`} decoding="async"`,1600):``}
        ${a.status===`available`?``:`<span class="tag tag-status">${c(a.status)}</span>`}
        ${a.is_demo?`<span class="tag tag-demo">Sample</span>`:``}
      </div>
      <div class="card-body">
        <p class="card-brand">${c(a.brand)}</p>
        <h3>${c(a.model)}${a.variant?` <span>${c(a.variant)}</span>`:``}</h3>
        <p class="spec-line">${a.year} · ${v(a)} · ${r(a.owners)} · ${a.cc} cc</p>
        ${_(a)[0]?`<p class="reason">${c(_(a)[0])}</p>`:``}
        <p class="price-row"><b>${y(a)}</b></p>
      </div>
    </a>
    <div class="card-actions">
      <a class="btn btn-sm btn-ghost" href="${n(u.phones[0])}">Call</a>
      <a class="btn btn-sm btn-primary" href="bike.html?id=${encodeURIComponent(a.id)}#enquire">Enquire</a>
    </div>
    <button class="wish-btn${i(a.id)?` on`:``}" data-wish="${c(a.id)}" aria-pressed="${i(a.id)}" aria-label="Save ${c(t(a))} to wishlist">${l.heart}</button>
  </article>`}function x(e=document){e.addEventListener(`click`,async e=>{let t=e.target.closest(`[data-wish]`);if(!t)return;e.preventDefault();let n=await a(t.dataset.wish);t.classList.toggle(`on`,n),t.setAttribute(`aria-pressed`,String(n))})}export{m as a,_ as c,x as i,v as n,g as o,y as r,f as s,b as t};