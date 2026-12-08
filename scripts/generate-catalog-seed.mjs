import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import vm from "node:vm";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const sourcePath = join(process.cwd(), "src", "data", "products.ts");
const source = readFileSync(sourcePath, "utf8");
const javascript = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const exports = {};
const seedModule = { exports };
vm.runInNewContext(javascript, { exports, module: seedModule, require: () => ({}) });
const products = seedModule.exports.PRODUCTS;

const text = (value) => `'${String(value ?? "").replaceAll("'", "''")}'`;
const json = (value) => `${text(JSON.stringify(value ?? {}))}::jsonb`;
const array = (value) => `array[${(value ?? []).map(text).join(", ")}]::text[]`;
const rows = products.map((product) => `(
  ${text(product.slug)}, ${text(product.name)}, ${text(product.subtitle)},
  ${text(product.category)}, ${text(product.vehicleTypeLabel)}, ${product.price},
  ${product.originalPrice ?? "null"}, ${text(product.availability)},
  ${text(product.availabilityLabel)}, ${Boolean(product.isFeatured)},
  ${Boolean(product.isBestseller)}, ${Boolean(product.isNewArrival)}, true, true,
  ${array(product.images)}, array[]::text[], ${product.video ? text(product.video) : "null"}, null,
  ${text(product.description)}, ${array(product.highlights)}, ${json(product.specs)},
  ${text(product.createdAt)}::timestamptz
)`);

const sql = `-- Existing local catalogue seed. Safe to run more than once.\n` +
  `insert into public.products (\n` +
  `  slug, name, subtitle, category_slug, vehicle_type_label, price, original_price,\n` +
  `  availability, availability_label, is_featured, is_bestseller, is_new_arrival,\n` +
  `  is_sample_listing, is_published, images, image_public_ids, video_url, video_public_id,\n` +
  `  description, highlights, specs, created_at\n) values\n${rows.join(",\n")}\n` +
  `on conflict (slug) do nothing;\n`;

writeFileSync(join(process.cwd(), "supabase", "seed.sql"), sql);
console.log(`Wrote ${products.length} product records to supabase/seed.sql`);
