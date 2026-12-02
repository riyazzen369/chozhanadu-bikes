import{C as e,S as t,f as n,i as r,m as i,n as a,x as o}from"./layout-BdAJUWDu.js";import{r as s}from"./data-EjdcMILv.js";import{i as c,t as l}from"./card-BTOHHTHV.js";var u=matchMedia(`(prefers-reduced-motion: reduce)`).matches,d=document.getElementById(`main`);d.innerHTML=`
<section class="film" aria-label="${i(o.name)} intro film">
  <div class="film-stage">
    <canvas class="film-canvas" aria-hidden="true"></canvas>
    <div class="film-grain" aria-hidden="true"></div>
    <div class="film-cap cap-intro" data-cap="intro">
      <img src="${o.logoLarge}" alt="${i(o.logoAlt)}" width="170" height="170" fetchpriority="high">
      <h1>${i(o.name)}</h1>
      <p>${i(o.tagline)}</p>
    </div>
    <div class="film-cap cap-mid" data-cap="a"><h2>Bikes at an <span class="accent">affordable</span> price.</h2><p>Excellent condition, every time.</p></div>
    <div class="film-cap cap-mid" data-cap="b"><h2>Especially for <span class="accent">elite</span> bikes.</h2><p>KTM · Yamaha · Royal Enfield · Bajaj</p></div>
    <div class="film-cap cap-mid" data-cap="c"><h2>${i(o.heroLine)}</h2><p>${i(o.trustLine)}</p></div>
    <div class="film-cap cap-end" data-cap="end">
      <h2>Find your next ride.</h2>
      <div class="cap-ctas">
        <a class="btn btn-primary" href="buy.html">Buy</a>
        <a class="btn btn-chrome" href="sell.html">Sell</a>
        <a class="btn btn-ghost" href="service.html">Service</a>
      </div>
      <div class="cap-call">${o.phones.map(n=>`<a href="${e(n)}">📞 ${t(n)}</a>`).join(``)}</div>
    </div>
    <div class="scroll-hint" aria-hidden="true"><span>Scroll</span><i></i></div>
    <div class="film-progress" aria-hidden="true"></div>
  </div>
</section>
<section class="section"><div class="wrap">
  <span class="eyebrow">What do you need?</span>
  <div class="quick">
    <a href="buy.html"><span class="ico">🏍️</span><b>Buy a bike</b><span>Browse our pre-owned stock</span></a>
    <a href="sell.html"><span class="ico">🔁</span><b>Sell your bike</b><span>Tell us about it, we'll call back</span></a>
    <a href="service.html"><span class="ico">🛠️</span><b>Service</b><span>Book a service slot</span></a>
    <a href="finance.html"><span class="ico">₹</span><b>Finance</b><span>Ask about down payment & EMI</span></a>
  </div>
</div></section>
<section class="section" style="padding-top:0"><div class="wrap">
  <div class="section-head"><div><span class="eyebrow">In the showroom</span><h2>Latest bikes</h2></div><a class="btn btn-ghost" href="buy.html">See all bikes</a></div>
  <p class="note">Sample listings based on bikes we've posted recently. Call to check what's available today.</p>
  <div class="grid" id="featured" style="margin-top:16px"></div>
</div></section>
<section class="section" style="padding-top:0"><div class="wrap">
  <span class="eyebrow">Brands we deal in</span>
  <div class="brands">${[`KTM`,`Yamaha`,`Royal Enfield`,`Bajaj`,`Kawasaki`].map(e=>`<a href="buy.html?brand=${encodeURIComponent(e)}">${e}</a>`).join(``)}</div>
</div></section>
<section class="section" style="padding-top:0"><div class="wrap">
  <span class="eyebrow">How it works</span><h2>Simple, in person</h2>
  <ol class="steps">
    <li><h3>Pick a bike</h3><p class="muted">Browse here or on our Instagram, then call or WhatsApp us.</p></li>
    <li><h3>See it, ride it</h3><p class="muted">Book a time to visit the showroom and check the bike yourself.</p></li>
    <li><h3>Ride home</h3><p class="muted">Ask us about down payment and paperwork options.</p></li>
  </ol>
</div></section>
<section class="section" style="padding-top:0"><div class="wrap visit">
  <div class="panel">
    <span class="eyebrow">Visit us</span><h2>${i(o.showrooms[0].name)}</h2>
    <p class="muted">${i(o.showrooms[0].address)}${o.showrooms[0].addressConfirmed?``:` <small>(to be confirmed)</small>`}</p>
    <div class="phones">${o.phones.map(n=>`<a class="btn btn-primary btn-sm" href="${e(n)}">Call ${t(n)}</a>`).join(``)}<a class="btn btn-wa btn-sm" href="${r()}" target="_blank" rel="noopener">WhatsApp</a></div>
  </div>
  <div class="ig-band"><div><span class="eyebrow">33K+ riders follow us</span><h3 style="font-size:1.5rem;margin:0">New bikes drop on Instagram first</h3></div><a class="btn btn-chrome" href="${o.instagram}" target="_blank" rel="noopener">@chozhanadu_bikes_trichy</a></div>
</div></section>`,a({overlay:!0,active:``}),c(),s().then(({bikes:e})=>{document.getElementById(`featured`).innerHTML=e.slice(0,6).map((e,t)=>l(e,t<1)).join(``)});var f={p:{x0:.15,x1:.85,y0:.46,y1:.88},l:{x0:.22,x1:.78,y0:.3,y1:.96}},p=document.querySelector(`.film-canvas`),m=p.getContext(`2d`,{alpha:!1}),h=[],g=e=>`naturalWidth`in e?e.naturalWidth:e.width,_=e=>`naturalHeight`in e?e.naturalHeight:e.height,v=720,y=0,b=innerWidth/innerHeight<1?`p`:`l`,x=75,S=0,C=-1,w=``;function T(){let e=p.clientWidth,t=p.clientHeight,n=b===`p`?16/9*v:9/16*v,r=Math.max(e/v,t/n),i=Math.max(1,Math.min(devicePixelRatio||1,2,1/r)),a=`${e}x${t}@${i.toFixed(2)}`;a!==w&&(w=a,p.width=Math.round(e*i),p.height=Math.round(t*i),m.imageSmoothingQuality=`high`,C=-1,D(S))}function E(e){for(let t=0;t<x;t++){let n=h[e-t],r=h[e+t];if(n)return n;if(r)return r}return null}function D(e){let t=E(e);if(!t||C===e&&t===h[e])return;let n=p.width,r=p.height,i=g(t),a=_(t),o=f[b],s=Math.min(Math.max(n/i,r/a),n/((o.x1-o.x0)*i),r/((o.y1-o.y0)*a)),c=i*s,l=a*s,u=(e,t,n,r)=>(e+n<0&&(e=-n),e+r>t&&(e=t-r),e),d=u((n-c)/2,n,o.x0*c,o.x1*c),v=u((r-l)/2,r,o.y0*l,o.y1*l);(c<n||l<r)&&(m.fillStyle=`#000`,m.fillRect(0,0,n,r)),m.drawImage(t,d,v,c,l);let y=n/(p.clientWidth||n);p.dataset.safe=[d+o.x0*c,v+o.y0*l,d+o.x1*c,v+o.y1*l].map(e=>Math.round(e/y)).join(`,`),C=h[e]?e:-1,p.dataset.frame=String(e)}var O=new Promise(e=>{let t=new Image;t.onload=()=>e(t.width>0),t.onerror=()=>e(!1),t.src=`data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A=`}),k=navigator.deviceMemory,A=typeof createImageBitmap==`function`&&(k===void 0||k>=4);async function j(){let e=++y,t=await fetch(`film/manifest.json`).then(e=>e.json()).catch(()=>({count:75}));x=t.count,t.safe&&(f=t.safe),t[b]?.w&&(v=t[b].w,w=``,T());let n=(t.formats??[`webp`]).includes(`avif`)&&await O?`avif`:`webp`;p.dataset.fmt=n;let r=e=>`film/${b}/${String(e).padStart(3,`0`)}.${n}`,i=async t=>{try{let n;if(A){let e=await fetch(r(t)).then(e=>{if(!e.ok)throw Error(String(e.status));return e.blob()});n=await createImageBitmap(e)}else{let e=new Image;e.decoding=`async`,e.src=r(t),await e.decode(),n=e}if(e!==y){`close`in n&&n.close();return}h[t]=n,(Math.abs(t-S)<3||C===-1)&&D(S)}catch{}};await i(0),D(0);let a=[...Array(x).keys()].filter(e=>e%6==0&&e).concat([...Array(x).keys()].filter(e=>e%6!=0)),o=0,s=navigator.connection,c=s?.saveData||/2g/.test(s?.effectiveType??``)?2:4;await Promise.all(Array.from({length:c},async()=>{for(;o<a.length&&e===y;)await i(a[o++])}))}var M={intro:document.querySelector(`[data-cap="intro"]`),a:document.querySelector(`[data-cap="a"]`),b:document.querySelector(`[data-cap="b"]`),c:document.querySelector(`[data-cap="c"]`),end:document.querySelector(`[data-cap="end"]`)},N=document.querySelector(`.scroll-hint`),P=document.querySelector(`.film-progress`),F=[[M.a,.2,.4],[M.b,.43,.62],[M.c,.64,.8]];function I(e){let t=.05;M.intro.style.opacity=String(Math.max(0,1-e/.14)),M.intro.style.transform=`translateY(${-e*300}px)`;for(let[n,r,i]of F){let a=Math.min(1,Math.max(0,Math.min((e-r)/t,(i-e)/t)));n.style.opacity=String(a),n.style.transform=`translateY(${(1-a)*24}px)`}let n=Math.min(1,Math.max(0,(e-.86)/.08));M.end.style.opacity=String(n),M.end.style.transform=`translateY(${(1-n)*30}px)`,M.end.classList.toggle(`live`,n>.5),N.style.opacity=e>.03?`0`:`1`,P.style.transform=`scaleX(${e})`}async function L(){let[{gsap:e},{ScrollTrigger:t},{default:r}]=await Promise.all([n(()=>import(`./gsap-C2W12wA9.js`),[],import.meta.url),n(()=>import(`./ScrollTrigger-Dg2oAicK.js`),[],import.meta.url),n(()=>import(`./lenis-gsV_eCs-.js`),[],import.meta.url)]);e.registerPlugin(t);let i=matchMedia(`(pointer: coarse)`).matches,a=new r({lerp:i?.12:.09,smoothWheel:!0,syncTouch:!1});a.on(`scroll`,t.update),e.ticker.add(e=>a.raf(e*1e3)),e.ticker.lagSmoothing(0);let o=0,s=0,c=i?.22:.16;e.ticker.add(()=>{let e=o-s;if(Math.abs(e)<.01)return;s+=e*c;let t=Math.round(s);t!==S&&(S=t,D(t))}),t.create({trigger:`.film`,start:`top top`,end:`bottom bottom`,onUpdate:e=>{o=e.progress*(x-1),I(e.progress)}});let l=document.querySelector(`.site-header`);t.create({trigger:`.film`,start:`bottom bottom-=2`,onEnter:()=>{l?.classList.add(`is-solid`),document.body.classList.add(`film-done`)},onLeaveBack:()=>{l?.classList.remove(`is-solid`),document.body.classList.remove(`film-done`)}})}T(),addEventListener(`resize`,()=>{let e=innerWidth/innerHeight<1?`p`:`l`;e!==b&&(b=e,h.forEach(e=>e&&`close`in e&&e.close()),h.length=0,C=-1,w=``,j()),T()}),u?(document.documentElement.classList.add(`reduced`),document.body.classList.add(`film-done`),j().then(()=>{S=x-1,D(S)}),I(1),M.intro.style.opacity=`0`):(j(),I(0),L());