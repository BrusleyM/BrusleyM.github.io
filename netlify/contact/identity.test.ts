import assert from "node:assert/strict";
import { test } from "node:test";
import { clientNetwork, fingerprintWith, mailboxOf } from "./identity.ts";

test("IPv6 clients are grouped by their 64 bit network however the address is written", () => {
  const network = clientNetwork("2001:db8:0:1:aaaa:bbbb:cccc:dddd");
  assert.equal(clientNetwork("2001:0DB8:0000:0001::1"), network);
  assert.equal(clientNetwork("2001:db8:0:1::"), network);
  assert.notEqual(clientNetwork("2001:db8:0:2::1"), network);
});

test("IPv4 addresses are kept whole", () => {
  assert.equal(clientNetwork("203.0.113.7"), "203.0.113.7");
  assert.equal(clientNetwork("::ffff:203.0.113.7"), "::ffff:203.0.113.7");
});

test("plus tags and capitals do not make a new mailbox", () => {
  assert.equal(mailboxOf("Ada+spam1@Example.com"), "ada@example.com");
});

test("fingerprints depend on the secret and do not contain the value", () => {
  const fingerprint = fingerprintWith("one")("ada@example.com");
  assert.match(fingerprint, /^[0-9a-f]{64}$/);
  assert.notEqual(fingerprintWith("two")("ada@example.com"), fingerprint);
});

test("the spellings Gmail delivers to one inbox are one mailbox", () => {
  for (const spelling of ["vic.tim@gmail.com", "V.I.C.T.I.M@googlemail.com", "victim+x@gmail.com"]) {
    assert.equal(mailboxOf(spelling), "victim@gmail.com");
  }
  assert.equal(mailboxOf("vic.tim@example.com"), "vic.tim@example.com");
});
