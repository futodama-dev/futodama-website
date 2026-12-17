// Work pages under /works/<slug>/ (first one: The Day the Draft Notice Came, product the_day_the_draft_notice_came).
// en and ja pages → the same product; the top card → product_interest; the game link → outbound_cta web_app;
// /works/ itself and any other work → never this product; existing pages unchanged (script.test.mjs).
// Run: node --test tests/
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

const CURRENT = readFileSync(new URL("../script.js", import.meta.url), "utf8");
const MAIN = execFileSync("git", ["show", "main:script.js"], { encoding: "utf8" });
const ID = "the_day_the_draft_notice_came";
const EN = "/works/the-day-the-draft-notice-came/";
const JA = "/ja/works/the-day-the-draft-notice-came/";
const GAME_EN = "https://the-day-the-draft-notice-came.pages.dev/en/";
const GAME_JA = "https://the-day-the-draft-notice-came.pages.dev/";

function run(source, path, { lang = "en", clicks = [], search = "", host = "futodama.app" } = {}) {
  const sent = [];
  const handlers = {};
  const location = new URL(`https://${host}${path}${search}`);
  const document = {
    querySelector: () => null, getElementById: () => null, documentElement: { lang }, prerendering: false, visibilityState: "hidden",
    addEventListener: (type, fn) => ((handlers[type] ||= []).push(fn)),
  };
  const window = { fetch: (url, init) => (sent.push(JSON.parse(init.body)), Promise.resolve()) };
  vm.runInNewContext(source, { window, document, location, navigator: { webdriver: false, userAgent: "Mozilla/5.0" }, URL, URLSearchParams, setTimeout: () => 0, clearTimeout: () => {}, Date, JSON, Object });
  for (const href of clicks) for (const fn of handlers.click || []) fn({ target: { closest: () => ({ href }) } });
  return sent;
}
const brief = (sent) => sent.map((e) => [e.event, e.page_path, e.lang, e.product, e.target]);

test("ja and en work pages: one product; the game link is an outbound web_app click of that product", () => {
  assert.deepEqual(brief(run(CURRENT, EN, { clicks: [GAME_EN, `${EN}#privacy`, JA] })), [
    ["site_page_view", EN, "en", ID, ""],
    ["outbound_cta", EN, "en", ID, "web_app"],
  ], "same product: the language switch and the #privacy anchor are no product_interest");
  assert.deepEqual(brief(run(CURRENT, JA, { lang: "ja", clicks: [GAME_JA] })), [
    ["site_page_view", JA, "ja", ID, ""],
    ["outbound_cta", JA, "ja", ID, "web_app"],
  ]);
  // before the change the same pages were the unregistered token "works" and the game link was not counted
  assert.deepEqual(brief(run(MAIN, EN, { clicks: [GAME_EN] })), [["site_page_view", EN, "en", "works", ""]]);
});

test("top card → work page: product_interest for the work, from / and /ja/", () => {
  assert.deepEqual(brief(run(CURRENT, "/", { clicks: [`https://futodama.app${EN}`] })).slice(1), [["product_interest", "/", "en", ID, "product_page"]]);
  assert.deepEqual(brief(run(CURRENT, "/ja/", { lang: "ja", clicks: [`https://futodama.app${JA}`] })).slice(1), [["product_interest", "/ja/", "ja", ID, "product_page"]]);
  assert.deepEqual(brief(run(CURRENT, "/arrvd/", { clicks: [`https://futodama.app${JA}`] })).slice(1), [["product_interest", "/arrvd/", "en", ID, "product_page"]]);
});

test("other /works/ paths are never this work: /works/ and an unregistered work stay the unregistered token works", () => {
  for (const path of ["/works/", "/ja/works/", "/works/another-work/", "/ja/works/another-work/", "/works/the-day-the-draft-notice-came-2/"]) {
    const [view] = run(CURRENT, path);
    assert.equal(view.product, "works", path);
  }
  const fromHome = brief(run(CURRENT, "/", { clicks: ["https://futodama.app/works/another-work/", "https://futodama.app/works/"] }));
  assert.deepEqual(fromHome.slice(1).map((e) => e[3]), ["works"], "an unregistered work page sends no product_interest; /works/ is the token works; none is this work");
  // a sub page of the work (none exists today) is the work's, as /arrvd/terms/ is ARRVD's
  assert.equal(run(CURRENT, `${EN}notes/`)[0].product, ID);
  // the game host is not mistaken for other web apps, and other hosts are not this game
  const out = brief(run(CURRENT, EN, { clicks: ["https://celestial.futodama.app/", "https://example.pages.dev/", "https://the-day-the-draft-notice-came.pages.dev.example.com/"] }));
  assert.deepEqual(out.slice(1), [["outbound_cta", EN, "en", "celestial_oracle", "web_app"]]);
});

test("QA hosts send nothing from the work pages (preview, local)", () => {
  for (const host of ["feature-x.futodama-website.pages.dev", "localhost", "127.0.0.1"]) {
    assert.deepEqual(run(CURRENT, EN, { host, clicks: [GAME_EN] }), [], host);
  }
});

test("collector: work page paths are stored as they are; other two-segment paths stay other", async () => {
  const load = (source) => import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}#${Math.random()}`);
  const current = await load(readFileSync(new URL("../functions/api/analytics/event.js", import.meta.url), "utf8"));
  const send = async (page_path, product, event = "site_page_view", target = "") => {
    const points = [];
    const request = new Request("https://futodama.app/api/analytics/event", {
      method: "POST", headers: { Origin: "https://futodama.app", "Content-Type": "application/json" },
      body: JSON.stringify({ event, page_path, lang: "en", product, target, source: "", medium: "", campaign: "", content: "" }),
    });
    const res = await current.onRequest({ request, env: { SITE_ANALYTICS: { writeDataPoint: (p) => points.push(p) } } });
    return [res.status, points[0]?.blobs[1], points[0]?.blobs[3]];
  };
  assert.deepEqual(await send(EN, ID), [204, EN, ID]);
  assert.deepEqual(await send(JA, ID), [204, JA, ID]);
  assert.deepEqual(await send(EN, ID, "outbound_cta", "web_app"), [204, EN, ID]);
  assert.deepEqual(await send("/works/", "works"), [204, "/works/", "works"]);
  for (const p of ["/arrvd/guardians/", "/x/y/", "/works/a/b/", "/works/the-day-the-draft-notice-came/privacy/", "/works/Bad/", "/ja/ja/works/x/"]) {
    assert.deepEqual((await send(p, "site")).slice(0, 2), [204, "other"], p);
  }
});

test("pages: footer, top card, sitemap and privacy point to the work; existing product links unchanged", () => {
  const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
  const mainOf = (p) => execFileSync("git", ["show", `main:${p}`], { encoding: "utf8" });
  for (const p of ["index.html", "privacy/index.html", "arrvd/index.html", "mojitsunagi/index.html"]) {
    assert.ok(read(p).includes(`<li><a href="${EN}">The Day the Draft Notice Came</a></li>`), p);
  }
  for (const p of ["ja/index.html", "ja/privacy/index.html", "ja/arrvd/index.html"]) {
    assert.ok(read(p).includes(`<li><a href="${JA}">召集令状が届いた日</a></li>`), p);
  }
  // top card (D-51): en "About this story →" (Option 1); the product links list keeps the full name; ja as proposed
  assert.ok(/aria-labelledby="draft-notice-heading"[\s\S]*?<a href="\/works\/the-day-the-draft-notice-came\/" class="link-arrow">About this story &rarr;<\/a>[\s\S]*?<\/article>/.test(read("index.html")), "en card link (D-51 Option 1)");
  assert.ok(read("index.html").includes(`<li><a href="${EN}" class="link-arrow">About The Day the Draft Notice Came &rarr;</a></li>`), "product links list");
  assert.ok(read("ja/index.html").includes(`<a href="${JA}" class="link-arrow">召集令状が届いた日について &rarr;</a>`));
  const sitemap = read("sitemap.xml");
  assert.ok(sitemap.includes(`<loc>https://futodama.app${EN}</loc>`) && sitemap.includes(`<loc>https://futodama.app${JA}</loc>`));
  assert.equal((sitemap.match(/<url>/g) || []).length, (mainOf("sitemap.xml").match(/<url>/g) || []).length + 2);
  assert.ok(read("privacy/index.html").includes(`For The Day the Draft Notice Came, see the <a href="${EN}#privacy">Privacy section</a> on its page.`));
  assert.ok(read("ja/privacy/index.html").includes(`『召集令状が届いた日』については、作品ページの「<a href="${JA}#privacy">プライバシーについて</a>」をご覧ください。`));
  // the three existing products' privacy sentences are byte-identical
  for (const p of ["privacy/index.html", "ja/privacy/index.html"]) {
    const legal = (s) => s.replace(/\r\n/g, "\n").match(/<p>\n\s+(?:Each futodama product|futodamaの各プロダクト)[\s\S]*?<\/p>/)[0];
    assert.equal(legal(read(p)), legal(mainOf(p)), p);
  }
});
