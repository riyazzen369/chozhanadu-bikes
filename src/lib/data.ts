import { DEMO_BIKES } from "./demo-bikes";
import type { Bike } from "./types";
import { BRAND } from "../config";

let cache: Promise<{ bikes: Bike[]; live: boolean }> | null = null;

/** Live stock from Supabase (plain REST read with the public anon key, so the 57 kB client isn't on the
 *  critical path); last good list is cached for instant repeat views. Falls back to bundled demo data. */
const CK = "cb-bikes-v1";
export function getBikes(): Promise<{ bikes: Bike[]; live: boolean }> {
  if (!cache) {
    cache = (async () => {
      const { url, key } = BRAND.supabase;
      const cached = (() => { try { const c = JSON.parse(sessionStorage.getItem(CK) || "null"); return Array.isArray(c) && c.length ? (c as Bike[]) : null; } catch { return null; } })();
      if (cached) return { bikes: cached, live: true };
      try {
        if (url && key) {
          const ctl = new AbortController();
          const t = setTimeout(() => ctl.abort(), 6000);
          const r = await fetch(`${url}/rest/v1/bikes?select=*&status=neq.hidden&order=created_at.desc`, { headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: ctl.signal });
          clearTimeout(t);
          const data = r.ok ? ((await r.json()) as Bike[]) : null;
          if (data && data.length) {
            try { sessionStorage.setItem(CK, JSON.stringify(data)); } catch { /* quota */ }
            return { bikes: data, live: true };
          }
        }
      } catch { /* fall through */ }
      return { bikes: DEMO_BIKES, live: false };
    })();
  }
  return cache;
}

export async function getBike(id: string): Promise<Bike | undefined> {
  const { bikes } = await getBikes();
  return bikes.find((b) => b.id === id) ?? DEMO_BIKES.find((b) => b.id === id);
}

export const bikeTitle = (b: Bike) => `${b.year} ${b.brand} ${b.model}`;
/** Responsive widths shipped for every site photo (Real-ESRGAN x2 masters, AVIF + WebP). */
export const WIDTHS = [600, 1080, 1600, 2160] as const;
const isFile = (base: string) => /^https?:|\.(webp|jpe?g|png|avif)$/i.test(base);
/** <picture> with AVIF + WebP srcsets for a site photo base path; plain <img> for external URLs. */
export function pic(base: string, sizes: string, attrs: string, maxW: 1080 | 1600 | 2160 = 2160): string {
  if (isFile(base)) return `<img src="${base}" ${attrs}>`;
  const ws = WIDTHS.filter((w) => w <= maxW);
  const set = (ext: string) => ws.map((w) => `${base}-${w}.${ext} ${w}w`).join(", ");
  return `<picture><source type="image/avif" srcset="${set("avif")}" sizes="${sizes}"><img src="${base}-1080.webp" srcset="${set("webp")}" sizes="${sizes}" ${attrs}></picture>`;
}
export const img = (base: string, w: 600 | 1080 | 1600 | 2160) => (isFile(base) ? base : `${base}-${w}.webp`);
