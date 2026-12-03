export interface InspectionArea {
  area: string;
  score: number; // 0-10
  checks: number;
  passed: number;
  note: string;
}
export interface Bike {
  id: string;
  brand: string;
  model: string;
  variant?: string | null;
  body: "motorcycle" | "scooter";
  year: number;
  km: number;
  price: number; // 0 = not disclosed
  fuel: string;
  cc: number;
  city: string;
  owners: number;
  color?: string | null;
  rto?: string | null;
  insurance_valid_till?: string | null;
  images: string[]; // base names, e.g. "images/bikes/x-1" (suffix -640.webp / -1200.webp)
  highlights: string[];
  inspection: { score?: number; areas?: InspectionArea[]; date?: string; labels?: string[] };
  status: "available" | "reserved" | "sold" | "hidden";
  is_demo: boolean;
}
