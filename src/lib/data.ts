import { DEMO_BIKES } from "./demo-bikes";
import type { Bike } from "./types";
import { sb } from "./sb";

let cache: Promise<{ bikes: Bike[]; live: boolean }> | null = null;

/** Live stock from Supabase; falls back to bundled demo data if the database is unreachable or empty. */
export function getBikes(): Promise<{ bikes: Bike[]; live: boolean }> {
  if (!cache) {
    cache = (async () => {
      try {
        const c = await sb();
        if (c) {
          const { data, error } = await c.from("bikes").select("*").neq("status", "hidden").order("created_at", { ascending: false });
          if (!error && data && data.length) return { bikes: data as Bike[], live: true };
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
export const img = (base: string, w: 600 | 1080) => (/^https?:|\.(webp|jpe?g|png|avif)$/i.test(base) ? base : `${base}-${w}.webp`);
