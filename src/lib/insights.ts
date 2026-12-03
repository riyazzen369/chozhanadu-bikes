import type { Bike } from "./types";
import { kms } from "./format";

/**
 * Honest, data-derived helpers for the bike page (inspired by how large used-vehicle sites explain a listing):
 * everything here is computed from fields we actually hold, never invented. Missing data simply produces nothing.
 */

/** Angle labels for the sample photos (we looked at every photo). A bike row can override them via inspection.labels. */
export const PHOTO_LABELS: Record<string, string[]> = {
  "re-himalayan-411-2021": ["Front three-quarter", "Exhaust and side panel close-up", "Front wheel and tank close-up"],
  "re-interceptor-650-2022": ["Front three-quarter", "Low front view", "Tail, shock and silencer"],
  "bajaj-ns200-2019": ["Front three-quarter", "Side view", "Front wheel and fork close-up"],
  "ktm-rc200-2018-a": ["Front three-quarter", "Front fairing and wheel close-up"],
  "ktm-rc200-2018-b": ["Front three-quarter", "Fairing and front wheel close-up", "Rear three-quarter"],
  "ktm-rc200-2021": ["Rear three-quarter", "Front fairing close-up", "Rear wheel and shock close-up"],
  "ktm-rc200-bs6-2021": ["Fairing and tank close-up", "Front three-quarter"],
};
export const photoLabel = (b: Bike, i: number): string => b.inspection?.labels?.[i] || PHOTO_LABELS[b.id]?.[i] || `Photo ${i + 1}`;

const NOW = () => new Date();
export const bikeAge = (b: Bike): number => Math.max(0, NOW().getFullYear() - b.year);

const monthYear = (iso: string): string | null => {
  const d = new Date(iso);
  return isNaN(+d) ? null : d.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
};
/** "Dec 2027" when the insurance date is known and still in the future, otherwise null. */
export function insuranceValidity(b: Bike): string | null {
  if (!b.insurance_valid_till) return null;
  const d = new Date(b.insurance_valid_till);
  return !isNaN(+d) && +d >= +NOW() ? monthYear(b.insurance_valid_till) : null;
}

/** Up to three short "why this bike" reasons, each backed by a real field. */
export function reasons(b: Bike): string[] {
  const out: string[] = [];
  if (b.owners === 1) out.push("Single owner");
  const age = bikeAge(b);
  if (b.km > 0 && age >= 1) {
    const perYear = b.km / age;
    if (perYear <= 6000) out.push(`Lightly used: about ${kms(Math.round(perYear / 100) * 100)} a year`);
  }
  if (age <= 3) out.push(`Recent model (${b.year})`);
  const ins = insuranceValidity(b);
  if (ins) out.push(`Insurance valid till ${ins}`);
  return out.slice(0, 3);
}
