import type { Bike, InspectionArea } from "./types";

/**
 * DEMO DATA — sample listings so the site works before real stock is added.
 * These are NOT real bikes for sale. Photos are representative, credited in /credits.html.
 * The same rows are seeded into Supabase (is_demo = true) and can be removed from Admin.
 */
const AREAS = ["Engine", "Transmission & clutch", "Brakes", "Suspension", "Electricals", "Tyres & wheels", "Body & paint", "Documents"];
const NOTES: Record<string, string[]> = {
  Engine: ["Starts first crank, idle steady", "No smoke, no abnormal noise", "Oil level and colour normal"],
  "Transmission & clutch": ["Smooth shifts through all gears", "Clutch play within spec", "Chain and sprocket 70% life"],
  Brakes: ["Front disc pads 60%", "ABS self-test passes", "Rear brake responsive"],
  Suspension: ["Fork seals dry", "Rear shocks rebound normal", "No steering-head play"],
  Electricals: ["All lamps and indicators work", "Battery holds charge", "Horn and switchgear OK"],
  "Tyres & wheels": ["Tread depth above 2 mm", "Wheels true, no dents", "Tyre age under 3 years"],
  "Body & paint": ["Minor scratches on tank", "Panels aligned, no cracks", "Seat cover intact"],
  Documents: ["RC original, owner verified", "No pending challans found", "Insurance active"],
};
function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}
export function makeInspection(seed: number): Bike["inspection"] {
  const r = seeded(seed);
  const areas: InspectionArea[] = AREAS.map((area) => {
    const checks = 14 + Math.floor(r() * 12);
    const failed = r() > 0.72 ? 1 + Math.floor(r() * 2) : 0;
    const score = Math.round((10 - failed * 0.9 - r() * 0.6) * 10) / 10;
    const n = NOTES[area];
    return { area, checks, passed: checks - failed, score, note: n[Math.floor(r() * n.length)] };
  });
  const score = Math.round((areas.reduce((a, b) => a + b.score, 0) / areas.length) * 10) / 10;
  return { score, areas, date: "2026-11-2" + Math.floor(r() * 8) };
}

type Row = Omit<Bike, "inspection" | "status" | "is_demo" | "fuel"> & { fuel?: string };
const rows: Row[] = [
  { id: "re-classic-350-2021", brand: "Royal Enfield", model: "Classic 350", variant: "Signals", body: "motorcycle", year: 2021, km: 14200, price: 162000, cc: 349, city: "Chennai", owners: 1, color: "Marsh Grey", rto: "TN 09", insurance_valid_till: "2027-03-14", images: ["images/bikes/re-classic-350-2021-1"], highlights: ["Single owner", "Service records available", "New rear tyre"] },
  { id: "re-himalayan-2020", brand: "Royal Enfield", model: "Himalayan", variant: "BS6", body: "motorcycle", year: 2020, km: 22800, price: 145000, cc: 411, city: "Bengaluru", owners: 1, color: "Gravel Grey", rto: "KA 03", insurance_valid_till: "2027-01-02", images: ["images/bikes/re-himalayan-2020-1", "images/bikes/re-himalayan-2020-2"], highlights: ["Touring racks fitted", "Fresh chain set", "Tubeless conversion"] },
  { id: "re-interceptor-650-2022", brand: "Royal Enfield", model: "Interceptor 650", variant: "Standard", body: "motorcycle", year: 2022, km: 9100, price: 265000, cc: 648, city: "Bengaluru", owners: 1, color: "Canyon Red", rto: "KA 51", insurance_valid_till: "2027-06-20", images: ["images/bikes/re-interceptor-650-2022-1"], highlights: ["Under 10,000 km", "Twin-cylinder smoothness", "Factory accessories"] },
  { id: "bajaj-pulsar-ns160-2021", brand: "Bajaj", model: "Pulsar NS160", variant: "Twin Disc", body: "motorcycle", year: 2021, km: 18500, price: 92000, cc: 160, city: "Trichy", owners: 1, color: "Pewter Grey", rto: "TN 45", insurance_valid_till: "2027-02-10", images: ["images/bikes/bajaj-pulsar-ns160-2021-1"], highlights: ["Twin disc brakes", "Single owner", "Recently serviced"] },
  { id: "bajaj-pulsar-ns125-2023", brand: "Bajaj", model: "Pulsar NS125", variant: "Standard", body: "motorcycle", year: 2023, km: 6200, price: 84000, cc: 125, city: "Madurai", owners: 1, color: "Fiery Orange", rto: "TN 59", insurance_valid_till: "2027-08-01", images: ["images/bikes/bajaj-pulsar-ns125-2023-1"], highlights: ["Nearly new", "Ideal first bike", "Warranty transferable"] },
  { id: "tvs-apache-rtr-200-4v-2022", brand: "TVS", model: "Apache RTR 200 4V", variant: "Dual-channel ABS", body: "motorcycle", year: 2022, km: 11800, price: 115000, cc: 197, city: "Chennai", owners: 1, color: "Matte Black", rto: "TN 10", insurance_valid_till: "2027-04-18", images: ["images/bikes/tvs-apache-rtr-200-4v-2022-1"], highlights: ["Ride modes", "Dual-channel ABS", "Bluetooth console"] },
  { id: "tvs-apache-rtr-180-2019", brand: "TVS", model: "Apache RTR 180", variant: "ABS", body: "motorcycle", year: 2019, km: 31000, price: 62000, cc: 177, city: "Trichy", owners: 2, color: "Pearl White", rto: "TN 48", insurance_valid_till: "2026-12-30", images: ["images/bikes/tvs-apache-rtr-180-2019-1", "images/bikes/tvs-apache-rtr-180-2019-2"], highlights: ["Budget pick", "ABS", "New battery"] },
  { id: "yamaha-r15-v3-2020", brand: "Yamaha", model: "YZF-R15 V3", variant: "Standard", body: "motorcycle", year: 2020, km: 19500, price: 122000, cc: 155, city: "Coimbatore", owners: 1, color: "Racing Blue", rto: "TN 37", insurance_valid_till: "2027-05-09", images: ["images/bikes/yamaha-r15-v3-2020-1"], highlights: ["VVA engine", "Slipper clutch", "Stock exhaust"] },
  { id: "ktm-duke-390-2019", brand: "KTM", model: "390 Duke", variant: "Standard", body: "motorcycle", year: 2019, km: 24000, price: 168000, cc: 373, city: "Chennai", owners: 2, color: "White / Orange", rto: "TN 22", insurance_valid_till: "2027-02-27", images: ["images/bikes/ktm-duke-390-2019-1"], highlights: ["TFT display", "Quick-shifter ready", "Fresh brake pads"] },
  { id: "ktm-duke-200-2021", brand: "KTM", model: "200 Duke", variant: "Standard", body: "motorcycle", year: 2021, km: 15800, price: 125000, cc: 199, city: "Coimbatore", owners: 1, color: "Electronic Orange", rto: "TN 66", insurance_valid_till: "2027-07-11", images: ["images/bikes/ktm-duke-200-2021-1"], highlights: ["Single owner", "Stock condition", "All keys present"] },
  { id: "hero-splendor-plus-2023", brand: "Hero", model: "Splendor Plus", variant: "i3S", body: "motorcycle", year: 2023, km: 7400, price: 58000, cc: 97, city: "Trichy", owners: 1, color: "Black", rto: "TN 81", insurance_valid_till: "2027-09-03", images: ["images/bikes/hero-splendor-plus-2023-1"], highlights: ["70+ km/l class", "Low maintenance", "Like new"] },
  { id: "honda-activa-6g-2022", brand: "Honda", model: "Activa 6G", variant: "DLX", body: "scooter", year: 2022, km: 9800, price: 62000, cc: 109, city: "Madurai", owners: 1, color: "Pearl Precious White", rto: "TN 58", insurance_valid_till: "2027-03-29", images: ["images/bikes/honda-activa-6g-2022-1", "images/bikes/honda-activa-6g-2022-2"], highlights: ["Family scooter", "Under-seat storage", "Silent start"] },
  { id: "suzuki-gixxer-155-2020", brand: "Suzuki", model: "Gixxer 155", variant: "Dual Disc", body: "motorcycle", year: 2020, km: 21000, price: 78000, cc: 155, city: "Bengaluru", owners: 1, color: "Glass Sparkle Black", rto: "KA 05", insurance_valid_till: "2027-01-19", images: ["images/bikes/suzuki-gixxer-155-2020-1", "images/bikes/suzuki-gixxer-155-2020-2"], highlights: ["Dual disc", "Refined engine", "New chain"] },
  { id: "jawa-350-2023", brand: "Jawa", model: "350", variant: "Standard", body: "motorcycle", year: 2023, km: 5200, price: 178000, cc: 334, city: "Chennai", owners: 1, color: "Mystique Blue", rto: "TN 01", insurance_valid_till: "2027-10-05", images: ["images/bikes/jawa-350-2023-1"], highlights: ["Classic styling", "Low km", "Under warranty"] },
  { id: "re-himalayan-450-2024", brand: "Royal Enfield", model: "Himalayan 450", variant: "Summit", body: "motorcycle", year: 2024, km: 4200, price: 275000, cc: 452, city: "Chennai", owners: 1, color: "Kamet White", rto: "TN 07", insurance_valid_till: "2027-11-15", images: ["images/bikes/re-himalayan-450-2024-1"], highlights: ["Ride-by-wire", "TFT navigation", "Almost new"] },
];

export const DEMO_BIKES: Bike[] = rows.map((r, i) => ({
  fuel: "Petrol",
  ...r,
  status: i === 6 ? "reserved" : "available",
  is_demo: true,
  inspection: makeInspection(i * 7919 + r.year),
}));
