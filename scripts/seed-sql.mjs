// Generates supabase/seed-demo-bikes.sql from src/lib/demo-bikes.ts (node >= 22.6 strips types)
import { writeFileSync } from "node:fs";
const { DEMO_BIKES } = await import("../src/lib/demo-bikes.ts");
const q = (v) => v == null ? "null" : `'${String(v).replace(/'/g, "''")}'`;
const arr = (a) => `array[${a.map(q).join(",")}]::text[]`;
const rows = DEMO_BIKES.map((b) => `(${q(b.id)},${q(b.brand)},${q(b.model)},${q(b.variant)},${q(b.body)},${b.year},${b.km},${b.price},${q(b.fuel)},${b.cc},${q(b.city)},${b.owners},${q(b.color)},${q(b.rto)},${arr(b.images)},${arr(b.highlights)},${q(JSON.stringify(b.inspection || {}))}::jsonb,${q(b.status)},true)`);
const sql = `insert into public.bikes (id,brand,model,variant,body,year,km,price,fuel,cc,city,owners,color,rto,images,highlights,inspection,status,is_demo) values\n${rows.join(",\n")}\non conflict (id) do update set brand=excluded.brand, model=excluded.model, variant=excluded.variant, body=excluded.body, year=excluded.year, km=excluded.km, price=excluded.price, fuel=excluded.fuel, cc=excluded.cc, city=excluded.city, owners=excluded.owners, color=excluded.color, rto=excluded.rto, images=excluded.images, highlights=excluded.highlights, inspection=excluded.inspection, status=excluded.status, is_demo=true;\n`;
writeFileSync("supabase/seed-demo-bikes.sql", sql);
console.log(sql.length);
