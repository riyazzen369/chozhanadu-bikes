import "../styles/base.css";
import "../styles/pages.css";
import { mountLayout, toast } from "../lib/layout";
import { sb, isAdmin } from "../lib/sb";
import { syncFromServer } from "../lib/wishlist";
import { esc, qs } from "../lib/format";

const main = document.getElementById("main")!;
mountLayout({ active: "login.html" });
const next = new URLSearchParams(location.search).get("next") || "wishlist.html";
const safeNext = /^[a-z0-9-]+\.html$/i.test(next) ? next : "wishlist.html";

async function render() {
  const c = await sb();
  if (!c) { main.innerHTML = `<section class="wrap page-hero"><h1>Sign in unavailable</h1><p>Please try again later.</p></section>`; return; }
  const { data } = await c.auth.getSession();
  const u = data.session?.user;
  if (u) {
    await syncFromServer();
    const admin = await isAdmin();
    main.innerHTML = `<section class="wrap page-hero" style="max-width:560px"><span class="eyebrow">Account</span><h1>You're signed in</h1><p>${esc(u.email)}</p>
      <div class="cta-stack"><a class="btn btn-primary" href="wishlist.html">My wishlist</a>${admin ? `<a class="btn btn-chrome" href="admin.html">Admin dashboard</a>` : ""}<button class="btn btn-ghost" id="out">Sign out</button></div></section>`;
    qs("#out").addEventListener("click", async () => { await c.auth.signOut(); toast("Signed out"); render(); });
    return;
  }
  main.innerHTML = `<section class="wrap page-hero" style="max-width:560px"><span class="eyebrow">Account</span><h1>Sign in</h1><p>Save bikes to your wishlist on any device.</p>
    <div class="tabs" role="tablist"><button role="tab" aria-selected="true" data-m="in">Sign in</button><button role="tab" aria-selected="false" data-m="up">Create account</button></div>
    <form class="panel" id="auth">
      <label class="field"><span>Email</span><input name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" enterkeyhint="next" required></label>
      <label class="field"><span>Password</span><input name="password" type="password" autocomplete="current-password" enterkeyhint="go" required minlength="8"></label>
      <button class="btn btn-primary btn-block" type="submit" id="go">Sign in</button>
      <button class="btn btn-ghost btn-block" type="button" id="magic" style="margin-top:10px">Email me a sign-in link instead</button>
    </form></section>`;
  let mode = "in";
  const f = qs<HTMLFormElement>("#auth");
  main.querySelectorAll<HTMLButtonElement>("[data-m]").forEach((b) => b.addEventListener("click", () => {
    mode = b.dataset.m!;
    main.querySelectorAll("[data-m]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
    qs("#go").textContent = mode === "in" ? "Sign in" : "Create account";
    (f.elements.namedItem("password") as HTMLInputElement).autocomplete = mode === "in" ? "current-password" : "new-password";
  }));
  const redirect = location.href.split("?")[0].split("#")[0];
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const email = (f.elements.namedItem("email") as HTMLInputElement).value.trim();
    const password = (f.elements.namedItem("password") as HTMLInputElement).value;
    const r = mode === "in"
      ? await c.auth.signInWithPassword({ email, password })
      : await c.auth.signUp({ email, password, options: { emailRedirectTo: redirect } });
    if (r.error) return toast(r.error.message, "err");
    if (mode === "up" && !r.data.session) return toast("Check your email to confirm your account.");
    location.href = safeNext;
  });
  qs("#magic").addEventListener("click", async () => {
    const el = f.elements.namedItem("email") as HTMLInputElement;
    if (!el.reportValidity()) return;
    const { error } = await c.auth.signInWithOtp({ email: el.value.trim(), options: { emailRedirectTo: redirect } });
    toast(error ? error.message : "Sign-in link sent — check your email.", error ? "err" : "ok");
  });
}
render();
