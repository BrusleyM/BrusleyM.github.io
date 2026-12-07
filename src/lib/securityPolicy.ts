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

function uniqueHashes(html: string, pattern: RegExp, read: (value: string) => string = (value) => value) {
  return [...new Set([...html.matchAll(pattern)].map((match) => hashSource(read(match[1]))))];
}

export type ExternalSources = { script: string[]; connect: string[]; image: string[] };

export function contentSecurityPolicyFor(html: string, external: ExternalSources) {
  const attributeHashes = uniqueHashes(html.replace(scriptOrStyleElement, ""), styleAttribute, decodeAttribute);
  const directives = {
    "default-src": ["'none'"],
    "script-src": ["'self'", ...external.script, ...uniqueHashes(html, inlineScript)],
    "style-src": ["'self'", ...uniqueHashes(html, inlineStyle)],
    "style-src-attr": attributeHashes.length ? ["'unsafe-hashes'", ...attributeHashes] : ["'none'"],
    "img-src": ["'self'", ...external.image],
    "font-src": ["'self'"],
    "connect-src": ["'self'", ...external.connect],
    "manifest-src": ["'self'"],
    "form-action": ["'self'"],
    "base-uri": ["'none'"],
  };
  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(" ")}`)
    .join("; ");
}

export function withSecurityMeta(html: string, external: ExternalSources) {
  const charset = html.match(charsetMeta);
  if (!charset) throw new Error("cannot place the security policy: the page has no charset meta tag");
  const meta =
    `<meta http-equiv="Content-Security-Policy" content="${contentSecurityPolicyFor(html, external)}"/>` +
    `<meta name="referrer" content="${referrerPolicy}"/>`;
  return html.replace(charsetMeta, () => `${charset[0]}${meta}`);
}
