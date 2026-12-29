import fs from "node:fs";
import path from "node:path";

const srcDir = path.resolve(process.cwd(), "node_modules/@electric-sql/pglite/dist");
const destDir = path.resolve(process.cwd(), "public/pglite");
const files = ["pglite.wasm", "initdb.wasm", "pglite.data"];

if (fs.existsSync(srcDir)) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const f of files) {
    const src = path.join(srcDir, f);
    const dest = path.join(destDir, f);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, dest);
    }
  }
}
