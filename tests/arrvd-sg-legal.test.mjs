// Singapore additions to the ARRVD legal pages (qa-notes legal-2026-11-14/250 D-2..D-5, E and 251):
// privacy §6 lists Singapore, §14 ends with a link to the Singapore part of §17, §17 has the
// Singapore section (DPO, rights, handling outside Singapore, "ARRVD in short"), §10 explains the
// short-lived deletion record, and support has the Singapore FAQ and the "pressured to share" answer,
// in English, Japanese and Malay. The in-app consent link target (#overseas) must stay.
// Run: node --test tests/*.test.mjs

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const raw = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const text = (path) =>
  raw(path)
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");

const LANGS = {
  en: {
    dir: "arrvd",
    countries: "ARRVD serves people living in Malaysia, Japan, Singapore and New Zealand.",
    s17: "17. Information for people in particular countries",
    dpo: "Data protection officer (Singapore).",
    marker: "we keep a minimal technical record of the deletion",
    inShort: "ARRVD in short (for Members aged 13 to 17)",
    faq: "Who can use ARRVD in Singapore?",
    pressure: "Someone is pressuring me to share. What can I do?",
    stop: "home screen › Arrival sharing › Don’t allow",
  },
  ja: {
    dir: "ja/arrvd",
    countries: "ARRVD はマレーシア、日本、シンガポール、ニュージーランドにお住まいの方を対象にしています。",
    s17: "17. 特定の国にお住まいの方への情報",
    dpo: "データ保護責任者（シンガポール）。",
    marker: "削除の最小限の技術的な記録",
    inShort: "ARRVDのかんたんな説明（13〜17歳のメンバーの方へ）",
    faq: "シンガポールでARRVDを使えるのは？",
    pressure: "共有するよう圧力をかけられています。どうすればよいですか？",
    stop: "ホーム画面の「到着・出発の共有」→「許可しない」",
  },
  ms: {
    dir: "ms/arrvd",
    countries: "kepada orang yang tinggal di Malaysia, Jepun, Singapura dan New Zealand.",
    s17: "17. Maklumat untuk orang di negara tertentu",
    dpo: "Pegawai perlindungan data (Singapura).",
    marker: "kami menyimpan rekod teknikal minimum tentang pemadaman tersebut",
    inShort: "ARRVD secara ringkas (untuk Ahli berumur 13 hingga 17 tahun)",
    faq: "Siapa yang boleh menggunakan ARRVD di Singapura?",
    pressure: "Seseorang mendesak saya untuk berkongsi. Apa yang boleh saya lakukan?",
    stop: "skrin utama › Arrival sharing › Don’t allow",
  },
};

test("privacy: §6 lists Singapore, §10 has the deletion record, §17 has the Singapore section", () => {
  for (const [lang, l] of Object.entries(LANGS)) {
    const t = text(`${l.dir}/privacy/index.html`);
    assert.ok(t.includes(l.countries), `${lang}: §6`);
    assert.ok(t.includes(l.marker), `${lang}: §10 deletion record`);
    assert.ok(t.includes(l.s17), `${lang}: §17 heading`);
    assert.ok(t.includes(l.dpo), `${lang}: DPO`);
    assert.ok(t.includes(l.inShort), `${lang}: ARRVD in short`);
    // §17 comes after §16 and before the end of the policy.
    assert.ok(t.indexOf(l.s17) > t.indexOf("16. "), `${lang}: §17 after §16`);
  }
});

test("privacy: §14 keeps #overseas and links to the Singapore part of §17", () => {
  for (const [lang, l] of Object.entries(LANGS)) {
    const html = raw(`${l.dir}/privacy/index.html`);
    assert.equal((html.match(/id="overseas"/g) || []).length, 1, `${lang}: #overseas`);
    assert.equal((html.match(/id="singapore"/g) || []).length, 1, `${lang}: #singapore`);
    const s14 = html.slice(html.indexOf('id="overseas"'), html.indexOf('id="particular-countries"'));
    assert.ok(s14.includes('href="#singapore"'), `${lang}: §14 line links to #singapore`);
  }
});

test("no Singapore text requires a particular email subject line", () => {
  for (const [lang, l] of Object.entries(LANGS)) {
    for (const page of ["privacy", "support"]) {
      const t = text(`${l.dir}/${page}/index.html`);
      assert.doesNotMatch(t, /“PDPA”|"PDPA"|「PDPA」/, `${lang}/${page}`);
    }
  }
});

test("support: Singapore FAQ and the pressured-to-share answer, with the app's stop path", () => {
  for (const [lang, l] of Object.entries(LANGS)) {
    const t = text(`${l.dir}/support/index.html`);
    assert.ok(t.includes(l.faq), `${lang}: Singapore FAQ`);
    assert.ok(t.includes(l.pressure), `${lang}: pressured-to-share answer`);
    assert.ok(t.includes(l.stop), `${lang}: stop path`);
    // The old label that the app doesn't have.
    assert.doesNotMatch(t, /home screen › Stop sharing|ホーム画面 › 共有を停止|skrin utama › Stop sharing/, `${lang}: no "Stop sharing" label`);
  }
});
