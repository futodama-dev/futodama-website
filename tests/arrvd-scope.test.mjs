// ARRVD product page (EN and JA): the "does / doesn't" block and the FAQ stay in step across languages
// (STEP 243b, 2026-12-08). Run: node --test tests/

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const LP = { en: read("arrvd/index.html"), ja: read("ja/arrvd/index.html") };
const block = (s) => {
  const i = s.indexOf('id="does-and-doesnt"');
  assert.ok(i > 0, "the does / doesn't block exists");
  return s.slice(i, s.indexOf("</section>", i));
};

test("both languages have the does / doesn't block with two lists of four items", () => {
  for (const [lang, s] of Object.entries(LP)) {
    const b = block(s);
    const lists = [...b.matchAll(/<ul>([\s\S]*?)<\/ul>/g)].map((m) => (m[1].match(/<li>/g) || []).length);
    assert.deepEqual(lists, [4, 4], lang);
    assert.ok(s.indexOf('id="does-and-doesnt"') > s.indexOf('id="how-it-works"'), `${lang}: inside How it works`);
  }
});

test("the doesn't list keeps the limits: no live map, no history, detection not guaranteed, not an emergency service", () => {
  const en = block(LP.en);
  for (const re of [/live location/, /movement history/, /late or not at all/, /emergency services/]) assert.match(en, re);
  const ja = block(LP.ja);
  for (const re of [/現在地/, /移動の履歴/, /検知できなかったり/, /緊急サービス/]) assert.match(ja, re);
});

test("the FAQ has the same number of questions in both languages", () => {
  const n = (s) => (s.match(/<details class="faq-item">/g) || []).length;
  assert.equal(n(LP.en), n(LP.ja));
  assert.equal(n(LP.en), 14);
});
