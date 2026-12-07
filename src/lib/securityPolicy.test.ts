import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { contentSecurityPolicyFor, withSecurityMeta } from "./securityPolicy.ts";

const none = { script: [], connect: [], image: [] };

const sha = (content: string) => `'sha256-${createHash("sha256").update(content).digest("base64")}'`;
const inPolicyOrder = (...contents: string[]) => contents.map(sha).sort().join(" ");
const directive = (policy: string, name: string) => policy.split("; ").find((part) => part.startsWith(`${name} `));

const page = [
  '<!DOCTYPE html><html><head><meta charSet="utf-8"/><style>body{margin:0}</style>',
  '<script src="/_next/a.js" async=""></script></head>',
  '<body style="color:red"><p style="font-family:&quot;A&quot;">x</p>',
  '<script>self.a="<p style=\\"color:blue\\">"</script><script id="b">self.b=1</script></body></html>',
].join("");

test("every inline script and style is allowed by its hash and nothing else inline is", () => {
  const policy = contentSecurityPolicyFor([page], none);
  assert.equal(
    directive(policy, "script-src"),
    `script-src 'self' ${inPolicyOrder('self.a="<p style=\\"color:blue\\">"', "self.b=1")}`,
  );
  assert.equal(directive(policy, "style-src"), `style-src 'self' ${sha("body{margin:0}")}`);
  assert.doesNotMatch(policy, /unsafe-inline|unsafe-eval/);
});

test("style attributes are hashed as the browser reads them and markup inside scripts is ignored", () => {
  const policy = contentSecurityPolicyFor([page], none);
  assert.equal(
    directive(policy, "style-src-attr"),
    `style-src-attr 'unsafe-hashes' ${inPolicyOrder("color:red", 'font-family:"A"')}`,
  );
});

test("a page without style attributes allows none", () => {
  assert.equal(directive(contentSecurityPolicyFor(["<p>x</p>"], none), "style-src-attr"), "style-src-attr 'none'");
});

test("external sources are allowed only for what they were listed for", () => {
  const policy = contentSecurityPolicyFor(["<p>x</p>"], {
    script: ["https://scripts.example"],
    connect: ["https://data.example"],
    image: ["https://pixels.example"],
  });
  assert.equal(directive(policy, "script-src"), "script-src 'self' https://scripts.example");
  assert.equal(directive(policy, "connect-src"), "connect-src 'self' https://data.example");
  assert.equal(directive(policy, "img-src"), "img-src 'self' https://pixels.example");
  assert.equal(directive(policy, "default-src"), "default-src 'none'");
  assert.equal(directive(policy, "media-src"), "media-src 'self'");
});

test("the policy and referrer policy are placed before any script", () => {
  const secured = withSecurityMeta(page, "default-src 'none'");
  const policyMeta = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'"/>`;
  assert.ok(secured.includes(policyMeta));
  assert.ok(secured.indexOf(policyMeta) < secured.indexOf("<script"));
  assert.ok(secured.includes('<meta name="referrer" content="strict-origin-when-cross-origin"/>'));
});

test("a page that cannot take the policy fails the build instead of shipping without one", () => {
  assert.throws(() => withSecurityMeta("<html><head></head></html>", "default-src 'none'"));
});

test("one policy covers every page because client navigation keeps the first page's policy", () => {
  const policy = contentSecurityPolicyFor(["<script>a</script>", "<style>b</style><script>a</script>"], none);
  assert.equal(directive(policy, "script-src"), `script-src 'self' ${sha("a")}`);
  assert.equal(directive(policy, "style-src"), `style-src 'self' ${sha("b")}`);
});
