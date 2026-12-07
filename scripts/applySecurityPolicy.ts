import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { externalSources } from "../src/data/externalSources.ts";
import { withSecurityMeta } from "../src/lib/securityPolicy.ts";

const exportFolder = "out";
const pages = readdirSync(exportFolder, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".html"));
if (!pages.length) throw new Error(`no exported pages found in ${exportFolder}`);

for (const page of pages) {
  const path = join(exportFolder, page);
  writeFileSync(path, withSecurityMeta(readFileSync(path, "utf8"), externalSources));
}
console.log(`security policy applied to ${pages.length} pages`);
