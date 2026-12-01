import "../styles/base.css";
import "../styles/pages.css";
import { mountLayout } from "../lib/layout";
import { getBikes } from "../lib/data";
import { card, wireWish } from "../lib/card";
import { localList, syncFromServer } from "../lib/wishlist";
import { currentUser } from "../lib/sb";
import { qs } from "../lib/format";

document.getElementById("main")!.innerHTML = `<section class="wrap page-hero"><span class="eyebrow">Wishlist</span><h1>Saved bikes</h1><p id="who" class="muted">Saved on this device. <a href="login.html">Sign in</a> to keep them across devices.</p></section><section class="wrap"><div class="grid" id="list"></div></section>`;
mountLayout({ active: "wishlist.html" });
wireWish();
async function draw() {
  const { bikes } = await getBikes();
  const ids = localList();
  const list = bikes.filter((b) => ids.includes(b.id));
  qs("#list").innerHTML = list.length ? list.map((b) => card(b)).join("") : `<div class="empty">No saved bikes yet. Tap ♡ on any bike to save it. <a href="buy.html">Browse bikes</a></div>`;
}
document.addEventListener("wishlist:change", draw);
draw();
currentUser().then((u) => { if (u) { qs("#who").textContent = `Synced to ${u.email}.`; syncFromServer(); } }).catch(() => {});
