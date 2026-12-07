import assert from "node:assert/strict";
import { test } from "node:test";
import { confidentialWork } from "../data/content.ts";
import { jsonForScript, llmsText, personSchema } from "./profile.ts";

test("search engines are told the full name, the preferred name and the city", () => {
  const person = personSchema();

  assert.equal(person.name, "Phashe Brusley Masemola");
  assert.equal(person.alternateName, "Brusley Masemola");
  assert.equal(person.address.addressLocality, "Johannesburg");
});

test("structured data cannot close the script tag it is written into", () => {
  assert.ok(!jsonForScript({ text: "</script>" }).includes("<"));
});

test("the summary for AI tools names the clients and links the CV without spaces in the address", () => {
  const text = llmsText();

  assert.match(text, /DAK/);
  assert.match(text, /CV: https:\/\/brusleym\.github\.io\/cv\/Brusley%20Masemola%20CV\.pdf/);
});

test("the confidential project is left out of everything written for machines", () => {
  const written = llmsText() + jsonForScript(personSchema());

  for (const work of confidentialWork) {
    for (const detail of [work.title, work.text, work.code]) assert.ok(!written.includes(detail));
  }
});
