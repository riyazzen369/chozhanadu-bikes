import{i as e,t}from"./data-BvgXwNYE.js";import{C as n,_ as r,a as i,c as a,g as o,h as s,m as c,t as l,x as u}from"./layout-Djedxk7x.js";var d=e=>e.km>0?s(e.km):`Low km`,f=e=>u.showPrices&&e.price>0?o(e.price):`Call for price`;function p(a,o=!1){let s=a.images[0];return`<article class="card${a.status===`available`?``:` is-`+a.status}">
    <a class="card-link" href="bike.html?id=${encodeURIComponent(a.id)}" aria-label="${c(t(a))}">
      <div class="card-img">
        ${s?`<img src="${e(s,600)}" srcset="${e(s,600)} 600w, ${e(s,1080)} 1080w" sizes="(min-width: 1100px) 340px, (min-width: 700px) 45vw, 92vw" width="600" height="600" alt="${c(t(a))}" ${o?`fetchpriority="high"`:`loading="lazy"`} decoding="async">`:``}
        ${a.status===`available`?``:`<span class="tag tag-status">${c(a.status)}</span>`}
        ${a.is_demo?`<span class="tag tag-demo">Sample</span>`:``}
      </div>
      <div class="card-body">
        <p class="card-brand">${c(a.brand)}</p>
        <h3>${c(a.model)}${a.variant?` <span>${c(a.variant)}</span>`:``}</h3>
        <p class="spec-line">${a.year} · ${d(a)} · ${r(a.owners)} · ${a.cc} cc</p>
        <p class="price-row"><b>${f(a)}</b></p>
      </div>
    </a>
    <div class="card-actions">
      <a class="btn btn-sm btn-ghost" href="${n(u.phones[0])}">Call</a>
      <a class="btn btn-sm btn-primary" href="bike.html?id=${encodeURIComponent(a.id)}#enquire">Enquire</a>
    </div>
    <button class="wish-btn${i(a.id)?` on`:``}" data-wish="${c(a.id)}" aria-pressed="${i(a.id)}" aria-label="Save ${c(t(a))} to wishlist">${l.heart}</button>
  </article>`}function m(e=document){e.addEventListener(`click`,async e=>{let t=e.target.closest(`[data-wish]`);if(!t)return;e.preventDefault();let n=await a(t.dataset.wish);t.classList.toggle(`on`,n),t.setAttribute(`aria-pressed`,String(n))})}export{m as i,d as n,f as r,p as t};