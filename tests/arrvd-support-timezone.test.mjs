// Support: times for places in other time zones (qa-notes legal-2026-11-14/302e N9; b0381f1 with the activity
// list corrected for ARRVD 1.0.4). The three languages say the same: each place has its own time zone, expected
// times and notifications follow it, and so does the activity list from 1.0.4 (the iPhone's time only when the
// place's time zone can't be confirmed for a record). The advice for versions before 1.0.2 must not come back.
// Run: node --test tests/*.test.mjs

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const PAGES = {
  en: {
    path: "arrvd/support/index.html",
    heading: "<h2>Times for places in other time zones</h2>",
    facts: ["Each place has its own time zone", "ARRVD 1.0.2 or later", "In ARRVD 1.0.4 or later, the activity list shows the time at the place, with the city name", "it shows your iPhone’s time."],
    old: ["Times are off for a place", "using the same time zone as the place", "shows times in your iPhone’s current time zone"],
  },
  ja: {
    path: "ja/arrvd/support/index.html",
    heading: "<h2>場所と時差があるときの時刻</h2>",
    facts: ["場所ごとにタイムゾーンがあり", "ARRVD 1.0.2以降", "ARRVD 1.0.4以降では、アクティビティの一覧は場所の現地時刻を表示し", "iPhoneの時刻を表示します。"],
    old: ["時刻がずれる場合", "タイムゾーンが一致していること", "iPhoneの現在のタイムゾーンで時刻を表示"],
  },
  ms: {
    path: "ms/arrvd/support/index.html",
    heading: "<h2>Masa bagi tempat dalam zon waktu lain</h2>",
    facts: ["Setiap tempat mempunyai zon waktunya sendiri", "ARRVD 1.0.2 atau lebih baharu", "Dalam ARRVD 1.0.4 atau lebih baharu, senarai aktiviti menunjukkan waktu di tempat itu, berserta nama bandar", "waktu iPhone anda dipaparkan."],
    old: ["Masa tidak tepat bagi sesuatu tempat", "menggunakan zon waktu yang sama dengan tempat itu", "mengikut zon waktu semasa iPhone anda"],
  },
};

test("support explains per-place time zones as the app works from 1.0.4, in every language", () => {
  for (const [lang, p] of Object.entries(PAGES)) {
    const html = readFileSync(new URL(`../${p.path}`, import.meta.url), "utf8");
    assert.equal(html.split(p.heading).length, 2, `${lang}: one heading`);
    const start = html.indexOf(p.heading);
    const section = html.slice(start, html.indexOf("<h2", start + p.heading.length));
    for (const fact of p.facts) assert.ok(section.includes(fact), `${lang}: ${fact}`);
    for (const old of p.old) assert.ok(!html.includes(old), `${lang}: outdated: ${old}`);
  }
});
