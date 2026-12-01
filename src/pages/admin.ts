import "../styles/base.css";
import "../styles/pages.css";
import { mountLayout, toast } from "../lib/layout";
import { sb, currentUser, isAdmin } from "../lib/sb";
import { esc, qs, qsa } from "../lib/format";
import { img } from "../lib/data";
import type { Bike } from "../lib/types";
import type { SupabaseClient } from "@supabase/supabase-js";

const main = document.getElementById("main")!;
mountLayout({ active: "admin.html" });
const STATUSES = ["new", "contacted", "confirmed", "done", "cancelled"];
const KIND_LABEL: Record<string, string> = { test_ride: "Visit / test ride", reserve: "Reserve", sell_inspection: "Sell bike", service: "Service", rto: "RTO", insurance: "Insurance", finance: "Finance", contact: "Contact", exchange: "Exchange", enquiry: "Enquiry" };

interface Booking { id: string; kind: string; bike_id: string | null; name: string; phone: string; email: string | null; city: string | null; slot_date: string | null; slot_time: string | null; details: Record<string, unknown>; status: string; created_at: string }

(async () => {
  const c = await sb();
  const u = await currentUser();
  if (!c || !u) { main.innerHTML = `<section class="wrap page-hero"><h1>Admin</h1><p>Please <a href="login.html?next=admin.html">sign in</a> with an admin account.</p></section>`; return; }
  if (!(await isAdmin())) { main.innerHTML = `<section class="wrap page-hero"><h1>Admin</h1><p>${esc(u.email)} is not an admin. Ask the site owner to add your account.</p></section>`; return; }
  main.innerHTML = `<section class="wrap page-hero" style="padding-bottom:0"><span class="eyebrow">Admin</span><h1>Dashboard</h1></section>
  <section class="wrap"><div class="tabs" role="tablist"><button role="tab" aria-selected="true" data-t="bookings">Bookings</button><button role="tab" aria-selected="false" data-t="bikes">Bikes</button></div><div id="pane"></div></section>`;
  const tabs = qsa<HTMLButtonElement>("[data-t]");
  tabs.forEach((t) => t.addEventListener("click", () => { tabs.forEach((x) => x.setAttribute("aria-selected", String(x === t))); t.dataset.t === "bikes" ? bikes(c) : bookings(c); }));
  bookings(c);
})();

async function bookings(c: SupabaseClient, filter = "") {
  const pane = qs("#pane");
  let q = c.from("bookings").select("*").order("created_at", { ascending: false }).limit(200);
  if (filter) q = q.eq("kind", filter);
  const { data, error } = await q;
  if (error) { pane.innerHTML = `<p class="note">${esc(error.message)}</p>`; return; }
  const rows = (data ?? []) as Booking[];
  pane.innerHTML = `<label class="field" style="max-width:280px"><span>Type</span><select id="kf"><option value="">All</option>${Object.entries(KIND_LABEL).map(([k, v]) => `<option value="${k}"${k === filter ? " selected" : ""}>${v}</option>`).join("")}</select></label>
  <p class="count">${rows.length} request${rows.length === 1 ? "" : "s"}</p>
  <div class="table-wrap"><table class="admin-table"><thead><tr><th>When</th><th>Type</th><th>Customer</th><th>Slot</th><th>Details</th><th>Status</th></tr></thead><tbody>
  ${rows.map((r) => `<tr><td>${new Date(r.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</td><td>${esc(KIND_LABEL[r.kind] ?? r.kind)}${r.bike_id ? `<br><a href="bike.html?id=${encodeURIComponent(r.bike_id)}">${esc(r.bike_id)}</a>` : ""}</td>
  <td>${esc(r.name)}<br><a href="tel:${esc(r.phone)}">${esc(r.phone)}</a>${r.email ? `<br>${esc(r.email)}` : ""}${r.city ? `<br><span class="muted">${esc(r.city)}</span>` : ""}</td>
  <td>${r.slot_date ? `${esc(r.slot_date)}<br>${esc(r.slot_time ?? "")}` : "—"}</td>
  <td style="max-width:280px;font-size:.85rem">${Object.entries(r.details || {}).map(([k, v]) => `<b>${esc(k)}</b>: ${esc(v)}`).join("<br>")}</td>
  <td><select data-id="${r.id}" aria-label="Status">${STATUSES.map((s) => `<option${s === r.status ? " selected" : ""}>${s}</option>`).join("")}</select></td></tr>`).join("") || `<tr><td colspan="6" class="muted">No requests yet.</td></tr>`}
  </tbody></table></div>`;
  qs<HTMLSelectElement>("#kf").addEventListener("change", (e) => bookings(c, (e.target as HTMLSelectElement).value));
  qsa<HTMLSelectElement>("select[data-id]").forEach((s) => s.addEventListener("change", async () => {
    const { error } = await c.from("bookings").update({ status: s.value }).eq("id", s.dataset.id!);
    toast(error ? error.message : "Status updated", error ? "err" : "ok");
  }));
}

const EMPTY: Bike = { id: "", brand: "", model: "", variant: "", body: "motorcycle", year: new Date().getFullYear(), km: 0, price: 0, fuel: "Petrol", cc: 150, city: "Trichy", owners: 1, color: "", rto: "", images: [], highlights: [], inspection: {}, status: "available", is_demo: false };

async function bikes(c: SupabaseClient) {
  const pane = qs("#pane");
  const { data, error } = await c.from("bikes").select("*").order("created_at", { ascending: false });
  if (error) { pane.innerHTML = `<p class="note">${esc(error.message)}</p>`; return; }
  const list = (data ?? []) as Bike[];
  pane.innerHTML = `<p><button class="btn btn-primary" id="add">+ Add bike</button></p><div id="editor"></div>
  <div class="table-wrap"><table class="admin-table"><thead><tr><th></th><th>Bike</th><th>Year · km</th><th>Price</th><th>Status</th><th></th></tr></thead><tbody>
  ${list.map((b) => `<tr><td>${b.images[0] ? `<img src="${img(b.images[0], 600)}" alt="" width="64" height="64" style="border-radius:8px;object-fit:cover">` : ""}</td><td><b>${esc(b.brand)} ${esc(b.model)}</b> ${esc(b.variant ?? "")}<br><span class="muted">${esc(b.id)}${b.is_demo ? " · sample" : ""}</span></td><td>${b.year} · ${b.km || "—"}</td><td>${b.price || "—"}</td><td>${esc(b.status)}</td><td><button class="btn btn-ghost btn-sm" data-edit="${esc(b.id)}">Edit</button></td></tr>`).join("")}
  </tbody></table></div>`;
  qs("#add").addEventListener("click", () => editor(c, EMPTY, true));
  qsa<HTMLButtonElement>("[data-edit]").forEach((b) => b.addEventListener("click", () => editor(c, list.find((x) => x.id === b.dataset.edit)!, false)));
}

function editor(c: SupabaseClient, b: Bike, isNew: boolean) {
  const ed = qs("#editor");
  const f = (k: keyof Bike, label: string, type = "text", extra = "") => `<label class="field"><span>${label}</span><input name="${k}" type="${type}" value="${esc(b[k] ?? "")}" ${extra}></label>`;
  ed.innerHTML = `<form class="panel" id="bf" style="margin-bottom:20px"><h2>${isNew ? "Add bike" : `Edit ${esc(b.id)}`}</h2><div class="grid-2">
    ${f("id", "ID (url slug, e.g. ktm-rc200-2021-blue)", "text", `required pattern="[a-z0-9-]{3,60}" ${isNew ? "" : "readonly"}`)}
    ${f("brand", "Brand", "text", "required")}${f("model", "Model", "text", "required")}${f("variant", "Variant")}
    ${f("year", "Model year", "number", 'required min="1990" max="2100"')}${f("km", "Km driven (0 = not stated)", "number", 'min="0"')}
    ${f("price", "Price ₹ (0 = call for price; hidden on site until enabled)", "number", 'min="0"')}${f("cc", "Engine cc", "number", 'min="0"')}
    ${f("owners", "Owners", "number", 'min="1" max="9"')}${f("city", "City")}${f("color", "Colour")}${f("rto", "RTO")}
    <label class="field"><span>Type</span><select name="body"><option${b.body === "motorcycle" ? " selected" : ""}>motorcycle</option><option${b.body === "scooter" ? " selected" : ""}>scooter</option></select></label>
    <label class="field"><span>Status</span><select name="status">${["available", "reserved", "sold", "hidden"].map((s) => `<option${s === b.status ? " selected" : ""}>${s}</option>`).join("")}</select></label>
  </div>
  <label class="field"><span>Photos — one per line (full image URL, or a site path like images/bikes/name-1)</span><textarea name="images" rows="4">${esc(b.images.join("\n"))}</textarea></label>
  <label class="field"><span>Highlights — one per line</span><textarea name="highlights" rows="3">${esc(b.highlights.join("\n"))}</textarea></label>
  <label class="field" style="flex-direction:row;gap:8px;align-items:center"><input type="checkbox" name="is_demo" ${b.is_demo ? "checked" : ""}> <span>Sample listing (shows "Sample" tag)</span></label>
  <div class="cta-row"><button class="btn btn-primary" type="submit">Save</button><button class="btn btn-ghost" type="button" id="cancel">Cancel</button></div>
  ${isNew ? "" : `<button class="btn btn-ghost btn-sm" type="button" id="del" style="margin-top:12px;color:#ff9a9a">Delete bike</button>`}</form>`;
  ed.scrollIntoView({ behavior: "smooth" });
  const form = qs<HTMLFormElement>("#bf");
  qs("#cancel").addEventListener("click", () => (ed.innerHTML = ""));
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const fd = new FormData(form);
    const s = (k: string) => String(fd.get(k) ?? "").trim();
    const n = (k: string) => Math.max(0, Math.round(+s(k) || 0));
    const lines = (k: string) => s(k).split("\n").map((x) => x.trim()).filter(Boolean);
    const row = { id: s("id"), brand: s("brand"), model: s("model"), variant: s("variant") || null, body: s("body"), year: n("year"), km: n("km"), price: n("price"), cc: n("cc"), owners: Math.max(1, n("owners")), city: s("city") || "Trichy", color: s("color") || null, rto: s("rto") || null, status: s("status"), images: lines("images"), highlights: lines("highlights"), is_demo: fd.get("is_demo") === "on", updated_at: new Date().toISOString() };
    const { error } = isNew ? await c.from("bikes").insert(row) : await c.from("bikes").update(row).eq("id", b.id);
    if (error) return toast(error.message, "err");
    toast("Saved");
    bikes(c);
  });
  qs("#del")?.addEventListener("click", async () => {
    if (!confirm(`Delete ${b.id}? This can't be undone.`)) return;
    const { error } = await c.from("bikes").delete().eq("id", b.id);
    toast(error ? error.message : "Deleted", error ? "err" : "ok");
    if (!error) bikes(c);
  });
}
