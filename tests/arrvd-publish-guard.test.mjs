// Guard for publishing the Singapore legal texts on top of what is already live (qa-notes
// legal-2026-11-14/255). The Singapore commit and the V1.0.3 support section (c3baea6) both add text
// after the general "Stopping sharing and withdrawing consent" list; this keeps both, in the agreed
// order (V1.0.3 section → pressure answer → Singapore), and keeps the guardian page's "Manage access"
// menu path (56dbd46) and the stop / withdraw / delete explanation in all three languages.
// Run: node --test tests/*.test.mjs

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const raw = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const SUPPORT = {
  en: {
    path: "arrvd/support/index.html",
    general: "<h2>Stopping sharing and withdrawing consent</h2>",
    v103: "When sharing and place monitoring stop (ARRVD 1.0.3 and later)",
    v103Last: "If you are using ARRVD 1.0.2 or earlier",
    difference: "Stopping sharing, withdrawing consent and deleting your account — what’s the difference?",
  },
  ja: {
    path: "ja/arrvd/support/index.html",
    general: "<h2>共有の停止・同意の撤回</h2>",
    v103: "共有と見守りが停止するタイミング（ARRVD 1.0.3以降）",
    v103Last: "ARRVD 1.0.2以前をご利用の場合",
    difference: "共有の停止・同意の撤回・アカウントの削除の違いは？",
  },
};

test("support en/ja: the V1.0.3 stop section stays, before the pressure answer and the Singapore section", () => {
  for (const [lang, s] of Object.entries(SUPPORT)) {
    const html = raw(s.path);
    const general = html.indexOf(s.general);
    const v103 = html.indexOf(s.v103);
    const v103Last = html.indexOf(s.v103Last);
    const pressure = html.indexOf('<h3 id="pressure">');
    const singapore = html.indexOf('<h2 id="singapore">');
    assert.ok(general > 0, `${lang}: general stop/withdraw section`);
    assert.ok(v103 > general, `${lang}: V1.0.3 section after the general list`);
    assert.ok(v103Last > v103, `${lang}: V1.0.3 section complete`);
    assert.ok(pressure > v103Last, `${lang}: pressure answer after the V1.0.3 section`);
    assert.ok(singapore > pressure, `${lang}: Singapore after the pressure answer`);
    // No other <h2> between the general heading and the pressure answer: both stay in the general part.
    assert.equal(html.slice(general + s.general.length, pressure).includes("<h2"), false, `${lang}: same section`);
    assert.equal((html.match(/id="pressure"/g) || []).length, 1, `${lang}: one #pressure`);
    assert.equal((html.match(/id="singapore"/g) || []).length, 1, `${lang}: one #singapore`);
    assert.ok(html.indexOf(s.difference) > singapore, `${lang}: stop / withdraw / delete explanation`);
  }
});

test("guardian pages keep the app's Manage access menu path", () => {
  assert.match(raw("arrvd/guardians/index.html"), /Manage access/);
  assert.match(raw("ja/arrvd/guardians/index.html"), /閲覧権限を管理/);
  assert.match(raw("ms/arrvd/guardians/index.html"), /Manage access/);
});
