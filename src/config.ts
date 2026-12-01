/**
 * BRAND CONFIG — the one file to edit when the real showroom name, city and logo arrive.
 * Everything visible (name, tagline, phone, WhatsApp, showrooms, colours) reads from here.
 * Supabase values are PUBLIC (publishable/anon key). Never put a service-role key in this repo.
 */
export const BRAND = {
  name: "RideBack Motors",
  short: "RideBack",
  /** Optional logo image path (relative to /public). Leave "" to use the text wordmark. */
  logo: "",
  tagline: "Pre-owned bikes, done properly.",
  heroLine: "Every bike deserves a second ride.",
  city: "Trichy",
  phone: "+91 90000 00000", // placeholder
  whatsapp: "919000000000", // placeholder, digits only with country code
  email: "hello@rideback.example", // placeholder
  /** Demo/placeholder flag: shows the "demo data" ribbon site-wide. Set false at launch. */
  demo: true,
  showrooms: [
    {
      id: "trichy",
      city: "Trichy",
      name: "Thillai Nagar Hub",
      address: "Demo address — 10th Cross, Thillai Nagar, Tiruchirappalli 620018",
      hours: "Mon–Sun · 10:00 AM – 8:00 PM",
      map: "https://www.google.com/maps/search/?api=1&query=Thillai+Nagar+Tiruchirappalli",
    },
    {
      id: "chennai",
      city: "Chennai",
      name: "Anna Nagar Hub",
      address: "Demo address — 2nd Avenue, Anna Nagar, Chennai 600040",
      hours: "Mon–Sun · 10:00 AM – 8:00 PM",
      map: "https://www.google.com/maps/search/?api=1&query=Anna+Nagar+Chennai",
    },
    {
      id: "bengaluru",
      city: "Bengaluru",
      name: "Indiranagar Hub",
      address: "Demo address — 100 Feet Road, Indiranagar, Bengaluru 560038",
      hours: "Mon–Sun · 10:00 AM – 8:00 PM",
      map: "https://www.google.com/maps/search/?api=1&query=Indiranagar+Bengaluru",
    },
    {
      id: "coimbatore",
      city: "Coimbatore",
      name: "RS Puram Hub",
      address: "Demo address — DB Road, RS Puram, Coimbatore 641002",
      hours: "Mon–Sat · 10:00 AM – 7:30 PM",
      map: "https://www.google.com/maps/search/?api=1&query=RS+Puram+Coimbatore",
    },
    {
      id: "madurai",
      city: "Madurai",
      name: "KK Nagar Hub",
      address: "Demo address — 80 Feet Road, KK Nagar, Madurai 625020",
      hours: "Mon–Sat · 10:00 AM – 7:30 PM",
      map: "https://www.google.com/maps/search/?api=1&query=KK+Nagar+Madurai",
    },
  ],
  /** Finance defaults used by every EMI calculator (indicative only). */
  finance: { rate: 11.5, minRate: 9.5, maxRate: 24, tenures: [12, 18, 24, 36, 48], downPct: 20 },
  /** Reservation token shown on the Reserve form (no payment is taken on this site). */
  reserveToken: 2000,
  supabase: {
    url: "https://yswtqtranjfpkpxmioyq.supabase.co",
    key: "sb_publishable_wYZVGzYzg7P56eEHF0BO8w_lhdYEBQv",
  },
};

export type Showroom = (typeof BRAND.showrooms)[number];
