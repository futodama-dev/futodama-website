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

// M-05 conditions (2026-12-09): the page states what the app and servers actually do.
test("the not-yet-confirmed timing names the per-place 5 / 10 / 15 minutes after the expected time", () => {
  assert.match(LP.en, /5, 10 or 15 minutes after the expected time/);
  assert.match(LP.ja, /5分後・10分後・15分後/);
  // The steps and the block explain the timing; summaries (meta, hero) may stay short.
  const how = (s) => s.slice(s.indexOf('id="how-it-works"'), s.indexOf("</section>", s.indexOf('id="how-it-works"')));
  assert.doesNotMatch(how(LP.en), /isn’t confirmed by the expected time[,.]/);
  assert.doesNotMatch(how(LP.ja), /予定の時刻までに確認できないときは/);
});

test("sharing: not-confirmed records, own consent, 13-17 guardian consent and Manage access are stated in both languages", () => {
  assert.match(LP.en, /arrivals not confirmed by the expected time — and only if you agree/);
  assert.match(LP.en, /Settings › Guardian requests and consents › Manage access/);
  assert.match(LP.ja, /予定の時刻までに確認できなかった到着）だけで、それもあなたが同意した場合に限ります/);
  assert.match(LP.ja, /「設定」→「保護者確認と同意」→「閲覧権限を管理」/);
  for (const s of Object.values(LP)) assert.doesNotMatch(s, /Who can see|見られる人」/);
});

test("stopping sharing separates the iPhone (right away) from the servers (when they receive it)", () => {
  assert.match(LP.en, /It stops on that iPhone right away\. Our servers apply it when they receive the change/);
  assert.match(LP.ja, /そのiPhoneでは直ちに止まります。サーバーへは、iPhoneがオンラインならすぐに、オフラインなら次につながったときに反映され/);
});

test("retention matches Privacy Policy section 10: 168 hours, hourly deletion, recovery copies up to 7 more days", () => {
  assert.match(LP.en, /after 7 days \(168 hours\); deletion runs every hour/);
  assert.match(LP.ja, /7日（168時間）で自動的に削除されます（削除の処理は1時間ごと）/);
});
