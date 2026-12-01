import { BRAND } from "../config";
import { esc, qsa } from "./format";
import { sb, currentUser } from "./sb";
import { toast, waLink } from "./layout";

export type Kind = "test_ride" | "reserve" | "sell_inspection" | "service" | "rto" | "insurance" | "finance" | "contact";

const TIMES = ["10:00 AM", "11:30 AM", "1:00 PM", "3:00 PM", "4:30 PM", "6:00 PM"];

export function slotPicker(name = "slot", days = 7): string {
  const out: string[] = [];
  const d = new Date();
  for (let i = 1; i <= days; i++) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i);
    const iso = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
    out.push(`<label class="chip"><input type="radio" name="${name}_date" value="${iso}" ${i === 1 ? "checked" : ""}><span><small>${x.toLocaleDateString("en-IN", { weekday: "short" })}</small>${x.getDate()} ${x.toLocaleDateString("en-IN", { month: "short" })}</span></label>`);
  }
  return `<fieldset class="slots"><legend>Pick a day</legend><div class="chip-row">${out.join("")}</div></fieldset>
  <fieldset class="slots"><legend>Pick a time</legend><div class="chip-row">${TIMES.map((t, i) => `<label class="chip"><input type="radio" name="${name}_time" value="${t}" ${i === 1 ? "checked" : ""}><span>${t}</span></label>`).join("")}</div></fieldset>`;
}

export function contactFields(opts: { city?: boolean; email?: boolean } = {}): string {
  return `<div class="grid-2">
    <label class="field"><span>Full name</span><input name="name" autocomplete="name" required minlength="2" maxlength="80"></label>
    <label class="field"><span>Mobile number</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" required pattern="[0-9+ \\-]{10,16}" placeholder="98xxxxxxxx"></label>
    ${opts.email ? `<label class="field"><span>Email (optional)</span><input name="email" type="email" autocomplete="email" maxlength="120"></label>` : ""}
    ${opts.city !== false ? `<label class="field"><span>City</span><select name="city">${BRAND.showrooms.map((s) => `<option${s.city === BRAND.city ? " selected" : ""}>${esc(s.city)}</option>`).join("")}</select></label>` : ""}
  </div>`;
}

/** Wire a <form>: validates, writes to Supabase `bookings`, falls back to local queue + WhatsApp. */
export function wireForm(form: HTMLFormElement, kind: Kind, extra: () => Record<string, unknown> = () => ({}), onDone?: (ref: string) => void) {
  form.noValidate = true;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    qsa(".field.invalid", form).forEach((f) => f.classList.remove("invalid"));
    const bad = qsa<HTMLInputElement>("input,select,textarea", form).filter((el) => !el.checkValidity());
    if (bad.length) {
      bad.forEach((el) => el.closest(".field")?.classList.add("invalid"));
      bad[0].focus();
      toast("Please check the highlighted fields.", "err");
      return;
    }
    const fd = new FormData(form);
    const get = (k: string) => (fd.get(k) as string | null)?.trim() || null;
    const slotName = form.dataset.slot || "slot";
    const { bike_id, ...rest } = extra() as { bike_id?: string };
    const details: Record<string, unknown> = { ...rest };
    for (const [k, v] of fd.entries()) {
      if (!["name", "phone", "email", "city", `${slotName}_date`, `${slotName}_time`].includes(k)) details[k] = v;
    }
    const row = {
      kind,
      bike_id: bike_id ?? null,
      name: get("name")!,
      phone: get("phone")!.replace(/[^0-9+ -]/g, ""),
      email: get("email"),
      city: get("city"),
      slot_date: get(`${slotName}_date`),
      slot_time: get(`${slotName}_time`),
      details,
    };
    const btn = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent || ""; btn.textContent = "Sending…"; }
    const ref = "RB-" + Date.now().toString(36).toUpperCase().slice(-6);
    let saved = false;
    try {
      const c = await sb();
      const u = await currentUser();
      if (c) {
        const { error } = await c.from("bookings").insert({ ...row, details: { ...details, ref }, user_id: u?.id ?? null });
        saved = !error;
        if (error) console.warn("booking insert", error.message);
      }
    } catch (err) { console.warn(err); }
    if (!saved) {
      const q = JSON.parse(localStorage.getItem("rb-pending") || "[]");
      q.push({ ...row, ref, at: new Date().toISOString() });
      localStorage.setItem("rb-pending", JSON.stringify(q));
    }
    if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label || "Submit"; }
    const msg = `Hi ${BRAND.name}, request ${ref}: ${kind.replace("_", " ")}${row.slot_date ? ` on ${row.slot_date} ${row.slot_time ?? ""}` : ""}. Name: ${row.name}.`;
    form.innerHTML = `<div class="done" role="status">
      <div class="done-tick" aria-hidden="true">✓</div>
      <h3>Request received</h3>
      <p>Reference <b>${ref}</b>. ${saved ? "Our team will call you to confirm." : "We couldn't reach the server, so your request is saved on this device — tap WhatsApp to send it to us now."}</p>
      <a class="btn btn-wa" target="_blank" rel="noopener" href="${waLink(msg)}">Confirm on WhatsApp</a>
    </div>`;
    toast(saved ? "Booked — we'll call to confirm." : "Saved on this device.");
    onDone?.(ref);
  });
}

/** Simple accessible modal sheet (bottom sheet on mobile). */
export function sheet(title: string, body: string): { el: HTMLElement; close: () => void } {
  const el = document.createElement("div");
  el.className = "sheet";
  el.innerHTML = `<div class="sheet-panel" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="sheet-head"><h2>${esc(title)}</h2><button class="sheet-x" aria-label="Close">×</button></div><div class="sheet-body">${body}</div></div>`;
  const prev = document.activeElement as HTMLElement | null;
  const close = () => { el.classList.remove("open"); document.documentElement.classList.remove("no-scroll"); setTimeout(() => el.remove(), 260); prev?.focus(); };
  el.addEventListener("click", (e) => { if (e.target === el || (e.target as HTMLElement).closest(".sheet-x")) close(); });
  el.addEventListener("keydown", (e) => e.key === "Escape" && close());
  document.body.append(el);
  document.documentElement.classList.add("no-scroll");
  requestAnimationFrame(() => { el.classList.add("open"); el.querySelector<HTMLElement>("input,select,button")?.focus(); });
  return { el, close };
}
