import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { externalSources } from "../src/data/externalSources.ts";
import { contentSecurityPolicyFor, withSecurityMeta } from "../src/lib/securityPolicy.ts";

const exportFolder = "out";
const isUnchangedPublicCopy = (file: string) => {
  const source = join("public", file);
  return existsSync(source) && readFileSync(source).equals(readFileSync(join(exportFolder, file)));
};
const pages = readdirSync(exportFolder, { recursive: true, encoding: "utf8" }).filter(
  (file) => file.endsWith(".html") && !isUnchangedPublicCopy(file),
);
if (!pages.length) throw new Error(`no exported pages found in ${exportFolder}`);

const documents = pages.map((page) => {
  const path = join(exportFolder, page);
  return { path, html: readFileSync(path, "utf8") };
});
const policy = contentSecurityPolicyFor(documents.map(({ html }) => html), externalSources);

for (const { path, html } of documents) writeFileSync(path, withSecurityMeta(html, policy));
console.log(`security policy applied to ${documents.length} pages`);
