// ARRVD New Zealand texts (legal-2026-11-14/251): the Privacy Policy part for New Zealand (section 17), the
// pointers to it from sections 11 and 14, the Support answers, and the information notice on the invitation
// page that a browser shows when the app doesn't open (IPP 3A: collection from someone else). All three
// languages must say the same facts. Nothing here may publish a postal or home address.
// Run: node --test tests/

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const text = (html) =>
  html
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");
const count = (s, re) => (s.match(new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g")) || []).length;

const PRIVACY = {
  en: "arrvd/privacy/index.html",
  ja: "ja/arrvd/privacy/index.html",
  ms: "ms/arrvd/privacy/index.html",
};
const SUPPORT = {
  en: "arrvd/support/index.html",
  ja: "ja/arrvd/support/index.html",
  ms: "ms/arrvd/support/index.html",
};

// Facts the New Zealand part has to state, per language (Privacy Act 2020: Privacy Officer, IPP 3A notice,
// access and correction in 20 working days, IPP 12 notice, breach notification, complaints to the OPC).
const FACTS = {
  en: [/Privacy Act 2020/, /Privacy Officer/, /futodama, an individual developer based in Malaysia/, /20 working days/, /48 hours/, /about a day after/, /comparable to New Zealand’s Privacy Act 2020/, /Privacy Commissioner/, /as soon as practicable/, /13 to 17/],
  ja: [/Privacy Act 2020/, /プライバシー・オフィサー/, /マレーシアを拠点とする個人開発者 futodama/, /20営業日/, /48時間/, /約1日後/, /同等の保護/, /プライバシー・コミッショナー/, /実行できる限り早く/, /13〜17歳/],
  ms: [/Privacy Act 2020/, /Pegawai Privasi/, /pembangun individu yang berpangkalan di Malaysia/, /20 hari bekerja/, /48 jam/, /kira-kira sehari/, /setanding dengan Privacy Act 2020/, /Privacy Commissioner/, /berkemungkinan menyebabkan/, /secepat yang boleh dilaksanakan/, /13 hingga 17/],
};
const COUNTRIES = {
  en: /ARRVD serves people living in\s+Malaysia, Japan, Singapore and New Zealand\./,
  ja: /ARRVD は\s*マレーシア、日本、シンガポール、ニュージーランドにお住まいの方/,
  ms: /tinggal di\s+Malaysia, Jepun, Singapura dan New Zealand\./,
};

test("the Privacy Policy lists New Zealand and has one New Zealand part with the required facts", () => {
  for (const [lang, path] of Object.entries(PRIVACY)) {
    const html = read(path);
    const t = text(html);
    assert.match(t, COUNTRIES[lang], `${lang}: section 6`);
    assert.equal(count(html, /id="new-zealand"/), 1, `${lang}: one #new-zealand target`);
    assert.equal(count(html, /id="particular-countries"/), 1, `${lang}: one section 17 heading`);
    assert.ok(count(html, /href="#new-zealand"/) >= 2, `${lang}: sections 11 and 14 point to the New Zealand part`);
    const nz = text(html.slice(html.indexOf('id="new-zealand"')));
    for (const fact of FACTS[lang]) assert.match(nz, fact, `${lang}: ${fact}`);
    assert.match(html.slice(html.indexOf('id="new-zealand"')), /href="https:\/\/www\.privacy\.org\.nz\/"/, `${lang}: OPC link`);
    assert.match(html.slice(html.indexOf('id="new-zealand"')), /mailto:futodama0610@gmail\.com/, `${lang}: Privacy Officer contact`);
  }
});

test("section 17 comes after section 16: Singapore, then New Zealand, then the legal links", () => {
  for (const [lang, path] of Object.entries(PRIVACY)) {
    const html = read(path);
    const s16 = html.search(/<h2>16\. /);
    const s17 = html.indexOf('<h2 id="particular-countries">17. ');
    const sg = html.indexOf('<h3 id="singapore">');
    const nz = html.indexOf('<h3 id="new-zealand">');
    const nav = html.indexOf('<nav class="legal-links"');
    assert.ok(s16 > 0 && s16 < s17 && s17 < sg && sg < nz && nz < nav, `${lang}: order`);
  }
});

test("no postal or home address is published for the operator or the Privacy Officer", () => {
  const ADDRESS = /\b(?:Jalan|Jln\.?|Lorong|Taman|Persiaran|P\.?O\.? Box|PO Box|Peti Surat|Street|Road)\b|\b\d{5}\s+(?:Kuala Lumpur|Selangor|Petaling Jaya|Shah Alam)\b|〒\s?\d{3}-?\d{4}/i;
  for (const path of [...Object.values(PRIVACY), ...Object.values(SUPPORT), "arrvd/invite-fallback.html"]) {
    assert.doesNotMatch(text(read(path)), ADDRESS, path);
  }
});

test("Support answers New Zealand questions and links to the policy part in its own language", () => {
  const LINK = { en: "/arrvd/privacy/#new-zealand", ja: "/ja/arrvd/privacy/#new-zealand", ms: "/ms/arrvd/privacy/#new-zealand" };
  const DAYS = { en: /20 working days/, ja: /20営業日/, ms: /20 hari bekerja/ };
  const EMERGENCY = { en: "<h2>In an emergency</h2>", ja: "<h2>緊急時</h2>", ms: "<h2>Dalam kecemasan</h2>" };
  const IPHONE_ONLY = { en: /currently available for iPhone only\./, ja: /iPhone版のみ提供しています。/, ms: /tersedia untuk iPhone sahaja\./ };
  for (const [lang, path] of Object.entries(SUPPORT)) {
    const html = read(path);
    assert.equal(count(html, /id="new-zealand"/), 1, `${lang}: one New Zealand block`);
    assert.ok(html.includes(`href="${LINK[lang]}"`), `${lang}: policy link`);
    // After the Singapore part, before the emergency note; iPhone only (Android isn't released); the general
    // "pressured to share" answer is linked, not repeated.
    const start = html.indexOf('<h2 id="new-zealand">');
    assert.ok(start > html.indexOf('<h2 id="singapore">') && html.indexOf('<h2 id="singapore">') > 0, `${lang}: after Singapore`);
    const end = html.indexOf("<h2", start + 4);
    assert.equal(html.slice(end).startsWith(EMERGENCY[lang]), true, `${lang}: right before the emergency note`);
    const nz = html.slice(start, end);
    assert.match(text(nz), DAYS[lang], `${lang}: 20 working days`);
    assert.match(nz, IPHONE_ONLY[lang], `${lang}: iPhone only`);
    assert.ok(nz.includes('href="#pressure"'), `${lang}: link to the pressure answer`);
    assert.equal(count(nz, /<h3>/), 2, `${lang}: two questions`);
  }
});

// "futodama" is a trading name. The New Zealand part says so. It makes no promise of its own to give out the
// operator's name or address: the Privacy Commissioner reads IPP 3 / IPP 3A "name and address" as satisfied by an
// equivalent such as an email or website (legal-2026-11-14/254). Section 16 (Japan's APPI Art. 32) is unchanged.
test("the New Zealand part says futodama is a trading name and promises no name or address on request", () => {
  const WORDS = {
    en: /“futodama” is the name the operator trades under\./,
    ja: /「futodama」は運営者が事業に用いている名称です。/,
    ms: /“futodama” ialah nama perniagaan yang digunakan oleh pengendali\./,
  };
  const PROMISE = {
    en: /full name and address|name and address without delay/i,
    ja: /氏名と住所|住所を遅滞なく/,
    ms: /nama penuh dan alamat|alamat pengendali/i,
  };
  for (const [lang, path] of Object.entries(PRIVACY)) {
    const html = read(path);
    const start = html.indexOf('id="new-zealand"');
    assert.ok(start > 0, `${lang}: New Zealand part`);
    const next = html.indexOf("<h3 id=", start + 1);
    const end = html.indexOf("</main>", start);
    const nz = text(html.slice(start, next > 0 ? next : end > 0 ? end : undefined));
    assert.match(nz, WORDS[lang], `${lang}: trading name`);
    assert.doesNotMatch(nz, PROMISE[lang], `${lang}: no name/address promise in the New Zealand part`);
  }
});

// The support time zone section (tests/arrvd-support-timezone.test.mjs) has to be published before or with this:
// the New Zealand answer above relies on per-place time zones.

test("section 14 keeps the withdrawal text and points to the New Zealand part, which points back to it", () => {
  const WITHDRAW = {
    en: ["You can withdraw it at any time, including in these ways:", "you can withdraw this agreement at any time (section 14)"],
    ja: ["この同意は、次の方法などで、いつでも撤回できます", "この同意はいつでも撤回できます（第14条）"],
    ms: ["Anda boleh menarik balik persetujuan ini pada bila-bila masa, termasuk dengan cara berikut:", "anda boleh menarik balik persetujuan ini pada bila-bila masa (seksyen 14)"],
  };
  for (const [lang, path] of Object.entries(PRIVACY)) {
    const html = read(path);
    const s14 = html.slice(html.indexOf('id="overseas"'), html.indexOf('id="particular-countries"'));
    assert.ok(s14.includes(WITHDRAW[lang][0]), `${lang}: section 14 withdrawal`);
    assert.ok(s14.includes('href="#new-zealand"'), `${lang}: section 14 pointer`);
    assert.ok(html.slice(html.indexOf('id="new-zealand"')).includes(WITHDRAW[lang][1]), `${lang}: New Zealand pointer`);
  }
});

test("the invitation page tells, in every language, who runs ARRVD, who sees the name, the rights and the policy", () => {
  const page = read("arrvd/invite-fallback.html");
  const sections = Object.fromEntries(
    [...page.matchAll(/<section lang="(\w+)" data-invite-lang="\1" class="invite-section">([\s\S]*?)<\/section>/g)].map((m) => [m[1], m[2]])
  );
  const NOTICE = {
    en: ["How ARRVD uses your information", "futodama, an individual developer", "only to the person who invited you", "shares your arrivals and departures", "see or correct", "48 hours", 'href="/arrvd/privacy/"'],
    ja: ["ARRVD での情報の扱い", "個人の開発者 futodama", "招待した人・あなた・必要な場合は保護者だけ", "あなたの到着・出発をファミリーに共有", "見ること・直すこと", "48時間", 'href="/ja/arrvd/privacy/"'],
    ms: ["Cara ARRVD menggunakan maklumat anda", "futodama, seorang pembangun individu", "hanya kepada orang yang menjemput anda", "Hanya selepas anda bersetuju, ARRVD berkongsi maklumat dengan keluarga anda apabila anda tiba di atau meninggalkan tempat", "melihat atau membetulkan", "48 jam", 'href="/ms/arrvd/privacy/"'],
  };
  for (const [lang, words] of Object.entries(NOTICE)) {
    assert.ok(sections[lang], `${lang}: section`);
    for (const w of words) assert.ok(sections[lang].includes(w), `${lang}: ${w}`);
    // The notice comes before "About invitations" so it is read before the practical details.
    const about = { en: "About invitations", ja: "招待について", ms: "Tentang jemputan" }[lang];
    assert.ok(sections[lang].indexOf(words[0]) < sections[lang].indexOf(`<h3>${about}</h3>`), `${lang}: order`);
  }
});

test("STEP 349: the New Zealand part agrees with sections 7, 10 and 14 (purposes, invitation retention, processing places, consent asked first)", () => {
  const RULES = {
    en: { must: [/keeping consent records \(section 10\)/, /may use facilities in other countries/, /asks for your agreement to this in the app before you use it/], not: [/only to run your family/, /You agreed to this handling/], keep: /An invitation that isn’t accepted is deleted about a day after it expires \(48 hours after it was made\)/ },
    ja: { must: [/同意の記録の保存（第10条）/, /ほかの国の設備を使うことがあります/, /使う前に、アプリでこの取り扱い/], not: [/お知らせを行うためだけに/, /に同意しています。この同意は/], keep: /作成から48時間）が切れた約1日後に削除します/ },
    ms: { must: [/menyimpan rekod persetujuan \(seksyen 10\)/, /mungkin menggunakan kemudahan di negara lain/, /sebelum anda menggunakannya/], not: [/hanya untuk menjalankan pemberitahuan/, /Anda telah bersetuju dengan pengendalian ini/], keep: /Jemputan yang tidak diterima dipadam kira-kira sehari selepas tamat tempohnya \(48 jam selepas dibuat\)/ },
  };
  for (const [lang, path] of Object.entries(PRIVACY)) {
    const html = read(path);
    const nz = text(html.slice(html.indexOf('id="new-zealand"')));
    for (const m of RULES[lang].must) assert.match(nz, m, `${lang}: ${m}`);
    for (const m of RULES[lang].not) assert.doesNotMatch(nz, m, `${lang}: ${m}`);
    assert.match(text(html), RULES[lang].keep, `${lang}: invitation retention in section 10`);
  }
});
