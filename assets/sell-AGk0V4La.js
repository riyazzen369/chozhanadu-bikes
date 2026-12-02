import{C as e,S as t,n,v as r,x as i}from"./layout-DLruUGa9.js";/* empty css              */import{a,r as o,t as s}from"./forms-ByfA5s7l.js";var c=[`KTM`,`Yamaha`,`Royal Enfield`,`Bajaj`,`TVS`,`Honda`,`Hero`,`Suzuki`,`Kawasaki`,`Jawa`,`Other`],l=new Date().getFullYear();document.getElementById(`main`).innerHTML=`<section class="wrap page-hero"><span class="eyebrow">Sell your bike</span><h1>Sell your bike to us</h1><p>Tell us about your bike and pick a time to bring it to the showroom. We'll check it and make you an offer in person.</p></section>
<section class="wrap" style="max-width:760px">
  <form class="panel steps-form" id="sell" data-slot="slot">
    <h2 class="step-h">Your bike</h2>
    <div class="grid-2">
      <label class="field"><span>Registration number (optional)</span><input name="reg_no" maxlength="14" placeholder="TN 45 AB 1234" autocapitalize="characters" autocomplete="off" spellcheck="false" enterkeyhint="next"></label>
      <label class="field"><span>Brand</span><select name="brand" required><option value="">Select brand</option>${c.map(e=>`<option>${e}</option>`).join(``)}</select></label>
      <label class="field"><span>Model</span><input name="model" required autocomplete="off" enterkeyhint="next" maxlength="60" placeholder="e.g. RC 200, R15 V3, Classic 350"></label>
      <label class="field"><span>Model year</span><select name="year" required>${Array.from({length:16},(e,t)=>l-t).map(e=>`<option>${e}</option>`).join(``)}</select></label>
      <label class="field"><span>Km driven</span><input name="km" type="number" inputmode="numeric" enterkeyhint="next" min="0" max="300000" required placeholder="e.g. 18000"></label>
      <label class="field"><span>Owners</span><select name="owners"><option value="1">1st owner</option><option value="2">2nd owner</option><option value="3">3rd owner or more</option></select></label>
      <label class="field"><span>Condition</span><select name="condition"><option>Excellent</option><option selected>Good</option><option>Needs some work</option></select></label>
      <label class="field"><span>Loan on the bike?</span><select name="loan"><option>No</option><option>Yes, still paying</option></select></label>
    </div>
    <label class="field"><span>Anything else? (modifications, service history, accident history)</span><textarea name="notes" maxlength="600"></textarea></label>
    ${i.sellEstimate?``:`<p class="note">We'll give you a price after seeing the bike — no online estimate yet.</p>`}
    <h2 class="step-h" style="margin-top:20px">Bring it in</h2>
    ${o()}
    <h2 class="step-h">Your details</h2>
    ${s()}
    <button class="btn btn-primary btn-block" type="submit">Book my visit</button>
    <p class="muted" style="font-size:.85rem;margin-top:10px">Prefer to talk? Call <a href="${e(i.phones[0])}">${t(i.phones[0])}</a> or <a href="${e(i.phones[1])}">${t(i.phones[1])}</a>.</p>
  </form>
</section>`,n({active:`sell.html`}),a(r(`#sell`),`sell_inspection`);