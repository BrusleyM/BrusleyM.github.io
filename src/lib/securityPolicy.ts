import { createHash } from "node:crypto";

export const referrerPolicy = "strict-origin-when-cross-origin";

const inlineScript = /<script(?![^>]*\ssrc=)(?:\s[^>]*)?>([\s\S]*?)<\/script>/g;
const inlineStyle = /<style(?:\s[^>]*)?>([\s\S]*?)<\/style>/g;
const scriptOrStyleElement = /<(script|style)(?:\s[^>]*)?>[\s\S]*?<\/\1>/g;
const styleAttribute = /<[a-z][^<>]*?\sstyle="([^"]*)"/g;
const charsetMeta = /<meta charset="utf-8"\s*\/?>/i;

const decodeAttribute = (value: string) =>
  value.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

const hashSource = (content: string) => `'sha256-${createHash("sha256").update(content).digest("base64")}'`;

function uniqueHashes(documents: string[], pattern: RegExp, read: (value: string) => string = (value) => value) {
  const contents = documents.flatMap((html) => [...html.matchAll(pattern)].map((match) => read(match[1])));
  return [...new Set(contents.map(hashSource))].sort();
}

export type ExternalSources = { script: string[]; connect: string[]; image: string[] };

export function contentSecurityPolicyFor(pages: string[], external: ExternalSources) {
  const markup = pages.map((html) => html.replace(scriptOrStyleElement, ""));
  const attributeHashes = uniqueHashes(markup, styleAttribute, decodeAttribute);
  const directives = {
    "default-src": ["'none'"],
    "script-src": ["'self'", ...external.script, ...uniqueHashes(pages, inlineScript)],
    "style-src": ["'self'", ...uniqueHashes(pages, inlineStyle)],
    "style-src-attr": attributeHashes.length ? ["'unsafe-hashes'", ...attributeHashes] : ["'none'"],
    "img-src": ["'self'", ...external.image],
    "font-src": ["'self'"],
    "media-src": ["'self'"],
    "connect-src": ["'self'", ...external.connect],
    "manifest-src": ["'self'"],
    "form-action": ["'self'"],
    "base-uri": ["'none'"],
  };
  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(" ")}`)
    .join("; ");
}

export function withSecurityMeta(html: string, policy: string) {
  const charset = html.match(charsetMeta);
  if (!charset) throw new Error("cannot place the security policy: the page has no charset meta tag");
  const meta =
    `<meta http-equiv="Content-Security-Policy" content="${policy}"/>` +
    `<meta name="referrer" content="${referrerPolicy}"/>`;
  return html.replace(charsetMeta, () => `${charset[0]}${meta}`);
}
