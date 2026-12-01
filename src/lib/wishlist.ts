import { sb, currentUser } from "./sb";
const KEY = "rb-wishlist";
export const localList = (): string[] => {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
};
const save = (l: string[]) => localStorage.setItem(KEY, JSON.stringify([...new Set(l)]));
export const has = (id: string) => localList().includes(id);

/** Toggle locally, and mirror to Supabase when signed in. Returns new state. */
export async function toggle(id: string): Promise<boolean> {
  const l = localList();
  const on = !l.includes(id);
  save(on ? [...l, id] : l.filter((x) => x !== id));
  document.dispatchEvent(new CustomEvent("wishlist:change"));
  try {
    const u = await currentUser();
    const c = await sb();
    if (u && c) {
      if (on) await c.from("wishlist").upsert({ user_id: u.id, bike_id: id }, { ignoreDuplicates: true });
      else await c.from("wishlist").delete().eq("user_id", u.id).eq("bike_id", id);
    }
  } catch { /* local copy still works */ }
  return on;
}

/** Merge the server list into local storage after sign-in. */
export async function syncFromServer() {
  const u = await currentUser();
  const c = await sb();
  if (!u || !c) return;
  const { data } = await c.from("wishlist").select("bike_id");
  const server = (data ?? []).map((r: { bike_id: string }) => r.bike_id);
  const local = localList();
  const missing = local.filter((id) => !server.includes(id));
  if (missing.length) await c.from("wishlist").upsert(missing.map((bike_id) => ({ user_id: u.id, bike_id })), { ignoreDuplicates: true });
  save([...local, ...server]);
  document.dispatchEvent(new CustomEvent("wishlist:change"));
}
