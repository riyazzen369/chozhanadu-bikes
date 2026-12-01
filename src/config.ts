/**
 * BRAND CONFIG — single place to edit business details.
 * Facts marked TO-CONFIRM came from public sources and must be confirmed by the client before launch.
 * Supabase values are PUBLIC (publishable key + RLS). Never put a service-role key in this repo.
 */
export const BRAND = {
  name: "Chozhanadu Bikes",
  short: "Chozhanadu",
  /** Client logo, used unaltered (only resized). */
  logo: "logo-256.webp",
  logoLarge: "logo-512.webp",
  logoAlt: "Chozhanadu Bikes — Sales & Service",
  tagline: "Sales & Service · Trichy", // from the logo
  /** Lines the client already uses publicly (Instagram). */
  heroLine: "Not an average dealership.",
  trustLine: "Trust is our priority.",
  city: "Trichy",
  phones: ["9791867693", "9003868484"], // from Instagram bio + captions
  /** WhatsApp business number — TO-CONFIRM (only a WhatsApp group link is public). */
  whatsapp: "919791867693",
  whatsappConfirmed: false,
  email: "", // TO-CONFIRM: none public
  instagram: "https://www.instagram.com/chozhanadu_bikes_trichy/",
  youtube: "https://youtube.com/@cholanadubikes",
  /** Sample-data mode: shows a ribbon and labels on every listing. Set false once real stock is loaded. */
  demo: true,
  /** Prices / down payments stay hidden until the client confirms they may be shown. */
  showPrices: false,
  /** Sell flow: instant price estimate is OFF until the client approves a formula. */
  sellEstimate: false,
  showrooms: [
    {
      id: "trichy",
      city: "Trichy",
      name: "Chozhanadu Bikes showroom",
      address: "Pattabiraman Street, near Maruti Hospital, Trichy", // TO-CONFIRM (2023 third-party listing)
      addressConfirmed: false,
      hours: "", // TO-CONFIRM: not public
      map: "https://www.google.com/maps/search/?api=1&query=Pattabiraman+Street+Trichy",
    },
  ],
  /** Services. `confirmed: false` = shown as an enquiry with a "to be confirmed" note. */
  services: [
    { id: "service", title: "Bike service & repairs", text: "Book a slot for general service, repairs or a pre-ride check.", confirmed: true }, // logo: "Sales & Service"
    { id: "finance", title: "Finance / down payment", text: "Ask about down-payment and EMI options on any bike.", confirmed: true }, // captions mention down payment
    { id: "exchange", title: "Exchange your bike", text: "Tell us about your current bike and we'll call you back.", confirmed: false },
    { id: "rto", title: "RTO / ownership transfer", text: "Help with RC ownership transfer paperwork.", confirmed: false },
    { id: "insurance", title: "Insurance renewal", text: "Renew or transfer two-wheeler insurance.", confirmed: false },
  ],
  finance: { rate: 12, minRate: 8, maxRate: 26, tenures: [12, 18, 24, 30, 36] },
  palette: { black: "#040404", chrome: "#D5D5D7", gunmetal: "#6F6564", orange: "#E86A22", blue: "#055198" },
  supabase: {
    url: "https://yswtqtranjfpkpxmioyq.supabase.co",
    key: "sb_publishable_wYZVGzYzg7P56eEHF0BO8w_lhdYEBQv",
  },
};
export type Showroom = (typeof BRAND.showrooms)[number];
export const telHref = (p: string) => `tel:+91${p}`;
export const fmtPhone = (p: string) => `${p.slice(0, 5)} ${p.slice(5)}`;
