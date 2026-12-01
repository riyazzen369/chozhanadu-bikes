import type { Bike } from "./types";

/**
 * SAMPLE DATA — built from bikes Chozhanadu Bikes posted on Instagram (Sep–Dec 2026).
 * Availability, km and details must be confirmed by the client; prices are intentionally omitted.
 * The same rows are seeded into Supabase (is_demo = true) and can be edited/removed in Admin.
 */
const b = (r: Omit<Bike, "fuel" | "status" | "is_demo" | "inspection" | "price"> & { price?: number }): Bike => ({
  fuel: "Petrol", price: 0, status: "available", is_demo: true, inspection: {}, ...r,
});
export const DEMO_BIKES: Bike[] = [
  b({ id: "re-interceptor-650-2022", brand: "Royal Enfield", model: "Interceptor 650", variant: null, body: "motorcycle", year: 2022, km: 0, cc: 648, city: "Trichy", owners: 1, color: null, rto: null, images: ["images/bikes/re-interceptor-650-2022-1", "images/bikes/re-interceptor-650-2022-2", "images/bikes/re-interceptor-650-2022-3"], highlights: ["Single owner", "Low kms", "Good condition"] }),
  b({ id: "ktm-rc200-2018-b", brand: "KTM", model: "RC 200", variant: "BS4", body: "motorcycle", year: 2018, km: 26970, cc: 199, city: "Trichy", owners: 1, images: ["images/bikes/ktm-rc200-2018-b-1", "images/bikes/ktm-rc200-2018-b-2", "images/bikes/ktm-rc200-2018-b-3"], highlights: ["Raw power", "Good condition"] }),
  b({ id: "ktm-rc200-2021", brand: "KTM", model: "RC 200", variant: null, body: "motorcycle", year: 2021, km: 0, cc: 199, city: "Trichy", owners: 1, images: ["images/bikes/ktm-rc200-2021-1", "images/bikes/ktm-rc200-2021-2", "images/bikes/ktm-rc200-2021-3"], highlights: ["Single owner", "Low km"] }),
  b({ id: "bajaj-ns200-2019", brand: "Bajaj", model: "Pulsar NS200", variant: null, body: "motorcycle", year: 2019, km: 25085, cc: 199, city: "Trichy", owners: 1, images: ["images/bikes/bajaj-ns200-2019-1", "images/bikes/bajaj-ns200-2019-2", "images/bikes/bajaj-ns200-2019-3"], highlights: ["Low km", "Good condition"] }),
  b({ id: "ktm-rc200-bs6-2021", brand: "KTM", model: "RC 200", variant: "BS6", body: "motorcycle", year: 2021, km: 0, cc: 199, city: "Trichy", owners: 1, images: ["images/bikes/ktm-rc200-bs6-2021-1", "images/bikes/ktm-rc200-bs6-2021-2"], highlights: ["Single owner", "Low km"] }),
  b({ id: "re-himalayan-411-2021", brand: "Royal Enfield", model: "Himalayan 411", variant: null, body: "motorcycle", year: 2021, km: 0, cc: 411, city: "Trichy", owners: 1, images: ["images/bikes/re-himalayan-411-2021-1", "images/bikes/re-himalayan-411-2021-2", "images/bikes/re-himalayan-411-2021-3"], highlights: ["Single owner", "Low km", "Good condition"] }),
  b({ id: "ktm-rc200-2018-a", brand: "KTM", model: "RC 200", variant: "BS4", body: "motorcycle", year: 2018, km: 0, cc: 199, city: "Trichy", owners: 1, images: ["images/bikes/ktm-rc200-2018-a-1", "images/bikes/ktm-rc200-2018-a-2"], highlights: ["Ready to fly condition"] }),
];
