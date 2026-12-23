import test from "node:test";
import assert from "node:assert/strict";
import { mergeLuckyResults, normalizeDatedResults, readLuckyResults, readExtraResults, mergeResultSources } from "../lib/shared-results.ts";
import { RESULT_GAMES } from "../lib/game-config.ts";
import { getHeroGames } from "../lib/result-highlights.ts";
import { parseFastResults, gamesForDate } from "../lib/fast-results-parser.ts";
import { resolveLiveCopy } from "../lib/site-copy.ts";
import { getDefaultHomePageData } from "../lib/default-data.ts";
import { getInformationPage } from "../lib/information-pages.ts";
import { createPageMetadata } from "../lib/seo.ts";
import { buildSitemap } from "../lib/sitemap.ts";
import { parseYearlyChartSlug } from "../lib/yearly-chart.ts";
import { MAIN_GAME_PAGES, mainGamePage, parseMainGamePage } from "../lib/main-game-pages.ts";

test("all twelve main games have unique chart routes and validate game/code pairs", () => {
  assert.equal(MAIN_GAME_PAGES.length, 12);
  assert.equal(new Set(MAIN_GAME_PAGES.map(game => game.href)).size, 12);
  assert.equal(mainGamePage("Delhi Bazar").href, "/delhi-bazar/satta-result-chart/db");
  assert.equal(mainGamePage("gaziyabad").slug, "ghaziabad");
  assert.equal(mainGamePage("disawer").slug, "disawar");
  for (const game of MAIN_GAME_PAGES) {
    assert.equal(parseMainGamePage(game.slug, game.code), game);
    assert.equal(parseMainGamePage(game.key, game.code), game);
    assert.equal(parseMainGamePage(game.slug, "wrong-code"), null);
  }
  assert.equal(parseMainGamePage("unknown", "db"), null);
});

test("sitemap contains public pages and unique canonical yearly charts, excluding internal and future URLs", () => {
  const sitemap = buildSitemap(RESULT_GAMES, new Date("2026-12-31T18:29:59Z"));
  const urls = sitemap.map(entry => new URL(entry.url));
  assert.equal(urls.length, 7 + MAIN_GAME_PAGES.length + RESULT_GAMES.length * 13);
  for (const game of MAIN_GAME_PAGES) assert.ok(urls.some(url => url.pathname === game.href));
  assert.equal(new Set(urls.map(url => url.href)).size, urls.length);
  for (const url of urls) {
    assert.equal(url.origin, "https://www.sattaofking.com");
    assert.equal(url.search, "");
    assert.ok(!/^\/(admin|api|search|cgi-bin)(\/|$)/.test(url.pathname));
    if (url.pathname.startsWith("/chart/")) {
      const chart = parseYearlyChartSlug(url.pathname.slice("/chart/".length), "2026-12-31");
      assert.ok(chart);
      assert.equal(chart.href, url.pathname);
    }
  }
  for (const path of ["/", "/live-results", "/chart", "/about-us", "/contact-us", "/privacy-policy", "/disclaimer"]) {
    assert.ok(urls.some(url => url.pathname === path));
  }
});

test("sitemap adds the new year's archives at IST midnight and validates custom market routes", () => {
  const sitemap = buildSitemap(RESULT_GAMES, new Date("2026-12-31T18:30:00Z"));
  assert.equal(sitemap.length, 7 + MAIN_GAME_PAGES.length + RESULT_GAMES.length * 14);
  assert.ok(sitemap.some(entry => entry.url.endsWith("/chart/disawar-2027")));
  const custom = buildSitemap([
    ...RESULT_GAMES,
    { key: "custom-bazar", name: "Custom Bazar", time: "01:00 PM" },
    { key: "invalid-123", name: "Invalid 123", time: "02:00 PM" },
  ], new Date("2026-12-22T00:00:00+05:30"));
  assert.ok(custom.some(entry => entry.url.endsWith("/chart/custom-bazar-2026")));
  assert.ok(!custom.some(entry => entry.url.includes("invalid-123")));
});

test("result titles and SEO roll over at IST midnight, including New Year", () => {
  const before = getDefaultHomePageData(new Date("2026-12-31T18:29:59Z"));
  const after = getDefaultHomePageData(new Date("2026-12-31T18:30:00Z"));
  assert.match(before.hero.title, /31 December 2026/);
  assert.match(after.hero.title, /01 January 2027/);
  assert.equal(after.seo.title, after.hero.title);
  assert.match(after.seo.description, /01 January 2027/);
  assert.match(after.seo.description, /2014 to 2027/);
});

test("previously saved dated result titles refresh without rewriting historical years", () => {
  const now = new Date("2027-01-01T00:00:00+05:30");
  assert.equal(resolveLiveCopy("Satta King Result Today – 21 December 2026 (Gali Disawar & Shri Ganesh Live)", now),
    "Satta King Result Today – 01 January 2027 (Gali Disawar & Shri Ganesh Live)");
  assert.equal(resolveLiveCopy("Gali Chart 2020; Public Gambling Act, 1867", now),
    "Gali Chart 2020; Public Gambling Act, 1867");
});

test("information copy and metadata advance archive years without changing policy revision dates", () => {
  const now = new Date("2026-12-31T18:30:00Z");
  const about = getInformationPage("about-us", now);
  assert.match(about.description, /2014–2027/);
  assert.match(about.blocks[0].text, /2014 to 2027/);
  assert.ok(about.blocks.some(block => block.type === "list" && block.items.some(item => item.includes("2014 to 2027"))));
  assert.match(getInformationPage("disclaimer", now).blocks.at(-1).text, /2014–2027/);
  assert.equal(getInformationPage("privacy-policy", now).blocks[0].text, "Last Updated: December 22, 2026");
  assert.ok(!JSON.stringify(about).includes("{{"));
});

test("page metadata resolves the same IST date across search and social previews", () => {
  const metadata = createPageMetadata({ title: "Results {{date}}", description: "Records 2014–{{year}}" },
    new Date("2026-12-31T18:30:00Z"));
  assert.equal(metadata.title, "Results 01 January 2027");
  assert.equal(metadata.description, "Records 2014–2027");
  assert.equal(metadata.openGraph.title, metadata.title);
  assert.equal(metadata.twitter.description, metadata.description);
});

const fastRow = (id, name, today, yesterday = "7") => `<tr class='game-result highlight' id='${id}'>
  <td class="game-details"><h3 class="game-name">${name}</h3><h3 class="game-time"> at 02:30 PM</h3></td>
  <td class="yesterday-number"><h3>${yesterday}</h3></td><td class="today-number"><h3>${today}</h3></td>
</tr>`;
const fastPage = rows => `<time datetime="2026-12-21T14:31:05+05:30">Updated</time><table>${rows}</table>`;

test("Fast importer discovers every result row, preserves zero and excludes ad rows", () => {
  const html = fastPage(fastRow("KB", "KALKA &amp; BAZAR", "00") + fastRow("SV", "SAVERA", "XX") + `<tr class="game-result" id="GL"><td><h3 class="game-name">SHOW YOUR GAME HERE</h3></td></tr>`);
  const snapshot = parseFastResults(html, new Date("2026-12-21T09:02:00Z"));
  assert.equal(snapshot.date, "2026-12-21");
  assert.equal(snapshot.yesterdayDate, "2026-12-20");
  assert.equal(snapshot.sourceUpdatedAt, "2026-12-21T09:01:05.000Z");
  assert.equal(snapshot.games.length, 2);
  assert.deepEqual(snapshot.games[0], { key: "kb", name: "KALKA & BAZAR", time: "02:30 PM", yesterday: "07", today: "00" });
  assert.equal(snapshot.games[1].today, null);
});

test("Fast importer rejects missing dates, changed markup, malformed numbers and conflicting duplicates", () => {
  assert.throws(() => parseFastResults(fastRow("KB", "KALKA", "05")), /date/);
  assert.throws(() => parseFastResults(fastPage("<p>Maintenance</p>")), /No result rows/);
  assert.throws(() => parseFastResults(fastPage(fastRow("KB", "KALKA", "123"))), /result value/);
  assert.throws(() => parseFastResults(fastPage(fastRow("KB", "KALKA", "05").replace('class="today-number"', 'class="changed"'))), /Missing result/);
  assert.throws(() => parseFastResults(fastPage(fastRow("KB", "KALKA", "05") + fastRow("KB", "KALKA", "06"))), /duplicate/);
});

test("Fast saved numbers retain their dates across IST midnight and expire from visible columns", () => {
  const snapshot = parseFastResults(fastPage(fastRow("KB", "KALKA", "00", "22")));
  assert.deepEqual(gamesForDate(snapshot, "2026-12-21")[0], snapshot.games[0]);
  const nextDay = gamesForDate(snapshot, "2026-12-22")[0];
  assert.equal(nextDay.yesterday, "00");
  assert.equal(nextDay.today, null);
  const expired = gamesForDate(snapshot, "2026-12-23")[0];
  assert.equal(expired.yesterday, null);
  assert.equal(expired.today, null);
  assert.equal(snapshot.games[0].today, "00");
});

test("hero shows one current result and two upcoming games, excluding secondary feeds", () => {
  const games = RESULT_GAMES.map(game => ({ ...game, yesterday: "22", today: null }));
  games.find(game => game.key === "sadar-bazar").today = "00";
  games.find(game => game.key === "kaliyar").today = "77";
  const hero = getHeroGames(games, new Date("2026-12-21T14:00:00+05:30"));
  assert.equal(hero.current.length, 1);
  assert.equal(hero.current[0].game.name, "Sadar Bazar");
  assert.equal(hero.current[0].result, "00");
  assert.equal(hero.current[0].previousDay, false);
  assert.equal(hero.current.length + hero.upcoming.length, 3);
  assert.deepEqual(hero.upcoming.map(item => item.game.name), ["Gwalior", "Delhi Bazar"]);
  assert.ok(![...hero.current, ...hero.upcoming].some(item => item.game.name === "Kaliyar"));
});

test("hero orders current results newest first and rolls upcoming games to tomorrow", () => {
  const games = RESULT_GAMES.map(game => ({ ...game, yesterday: "22", today: "05" }));
  const hero = getHeroGames(games, new Date("2026-12-21T23:50:00+05:30"));
  assert.deepEqual(hero.current.map(item => item.game.name), ["Gali"]);
  assert.ok(hero.current.every(item => !item.previousDay));
  assert.deepEqual(hero.upcoming.map(item => item.game.name), ["Disawar", "Sadar Bazar"]);
  assert.ok(hero.upcoming.every(item => item.tomorrow));
});

test("hero leaves missing results waiting and handles empty feeds", () => {
  const games = RESULT_GAMES.map(game => ({ ...game, yesterday: "--", today: null }));
  const hero = getHeroGames(games, new Date("2026-12-21T12:00:00+05:30"));
  assert.equal(hero.current.length, 1);
  assert.ok(hero.current.every(item => item.result === null && !item.previousDay));
  assert.deepEqual(getHeroGames([], new Date()), { current: [], upcoming: [] });
});

const keys = new Set(RESULT_GAMES.map(game => game.key));
const from = "2026-12-01", to = "2026-12-11";
const record = (game, resultNumber, updatedAt = "2026-12-11T09:00:00Z", date = to) => ({ game, date, resultNumber, updatedAt });

test("latest dated correction wins regardless of query order; aliases and zero survive", () => {
  const rows = normalizeDatedResults([record("GHAZIABAD", "00", "2026-12-11T10:00:00Z"), record("gaziyabad", "19"), record("DELHI BAZAAR", "4")], keys, from, to);
  assert.equal(rows.find(row => row.game === "gaziyabad").resultNumber, "00");
  assert.equal(rows.find(row => row.game === "delhi-bazar").resultNumber, "04");
});

test("invalid dates, placeholders and out-of-range records are excluded", () => {
  const rows = normalizeDatedResults([
    record("gali", "--"), record("gali", "XX"), record("gali", "999"),
    record("gali", "45", undefined, "2026-02-30"), record("gali", "45", undefined, "2026-12-12"), record("other-game", "45"), record("gali", "0"),
  ], keys, from, to);
  assert.deepEqual(rows.map(row => row.resultNumber), ["00"]);
});

test("six snapshot markets match Lucky's live snapshot; others keep dated records", () => {
  const rows = mergeLuckyResults([record("gwalior", "57"), record("delhi-bazar", "04")], [
    { name: "GWALIOR", fetchedAt: "2026-12-11T09:47:15Z", todayResult: "71", yesterdayResult: "57" },
    { name: "DELHI BAZAR", fetchedAt: "2026-12-11T09:47:15Z", todayResult: "99" },
  ], keys, from, to);
  assert.equal(rows.find(row => row.game === "gwalior" && row.date === to).resultNumber, "71");
  assert.equal(rows.find(row => row.game === "delhi-bazar").resultNumber, "04");
});

test("snapshot dates use fetchedAt in IST, including midnight and month boundaries", () => {
  const rows = mergeLuckyResults([], [
    { name: "AGRA", fetchedAt: "2026-11-30T18:40:00Z", todayResult: "00", yesterdayResult: "7" },
    { name: "ALWAR", fetchedAt: "not-a-date", todayResult: "10" }, { name: "DWARKA", todayResult: "10" },
  ], keys, "2026-11-01", to);
  assert.deepEqual(rows.map(row => [row.date, row.resultNumber]), [["2026-11-30", "07"], ["2026-12-01", "00"]]);
  assert(!rows.some(row => row.date === to));
});

test("existing imported history remains visible while shared live records override copies", () => {
  const imported = normalizeDatedResults([record("agra", "33", undefined, "2026-12-01"), record("agra", "99", undefined, "2026-12-10")], keys, from, to);
  const live = mergeLuckyResults([], [{ name: "AGRA", fetchedAt: "2026-12-11T09:47:15Z", yesterdayResult: "73", todayResult: "--" }], keys, from, to);
  const result = mergeResultSources(imported, live);
  assert.equal(result.find(row => row.date === "2026-12-01").resultNumber, "33");
  assert.equal(result.find(row => row.date === "2026-12-10").resultNumber, "73");
});

function fakeDatabase(data, calls = []) {
  return { collection(name) { return { find(filter) {
    calls.push({ collection: name, filter });
    const cursor = { sort() { return cursor; }, async toArray() { return data[name] || []; } };
    return cursor;
  } }; } };
}

test("live reads use existing collections and see corrections on the next read", async () => {
  const data = { results: [record("delhi-bazar", "04")], externalgames: [] }, calls = [];
  const db = fakeDatabase(data, calls);
  assert.equal((await readLuckyResults(db, keys, from, to))[0].resultNumber, "04");
  data.results = [record("delhi-bazar", "00")];
  assert.equal((await readLuckyResults(db, keys, from, to))[0].resultNumber, "00");
  assert.deepEqual([...new Set(calls.map(call => call.collection))], ["results", "externalgames"]);
  assert.deepEqual(calls[0].filter, { date: { $gte: from, $lte: to } });
});

test("extra archive links the same ObjectId and string game references", async () => {
  const calls = [], id = { toString: () => "shared-game-id" };
  const rows = await readExtraResults(fakeDatabase({ games: [{ _id: id, name: "SHRI GANESH" }], gameresults: [{ game: "shared-game-id", resultDate: to, result: "05" }] }, calls), keys, from, to);
  assert.equal(rows[0].game, "shri-ganesh");
  assert.equal(rows[0].resultNumber, "05");
  assert.deepEqual(calls[1].filter.game.$in, [id, "shared-game-id"]);
});

test("feed routes all built-in markets to Lucky and preserves imported history without writing", async () => {
  process.env.MONGODB_URI = "mongodb://127.0.0.1/test-content";
  process.env.LUCKY_MONGODB_URI = "mongodb://127.0.0.1/test-lucky";
  process.env.EXTRA_GAMES_MONGODB_URI = "mongodb://127.0.0.1/test-extra";
  const { default: mongoose } = await import("mongoose");
  const { SiteContent } = await import("../lib/models/site-content.ts");
  const calls = [];
  const extra = fakeDatabase({ games: [{ _id: "extra-id", name: "DELHI BAZAR" }], gameresults: [{ game: "extra-id", resultDate: to, result: "99" }] }, calls);
  const lucky = fakeDatabase({ results: [record("delhi-bazar", "04")], externalgames: [] }, calls);
  const content = fakeDatabase({ lucky_website_results: [record("agra", "33", undefined, "2026-12-01")] }, calls);
  const original = { connect: mongoose.connect, createConnection: mongoose.createConnection, findOne: SiteContent.findOne };
  mongoose.connect = async () => ({ connection: content });
  mongoose.createConnection = uri => ({ asPromise: async () => uri.includes("test-lucky") ? lucky : extra });
  SiteContent.findOne = () => ({ select() { return this; }, lean: async () => null });
  try {
    const { getResultFeed, resultSource } = await import("../lib/results.ts");
    for (const game of RESULT_GAMES) assert.equal(resultSource(game.key), "lucky", game.key);
    assert.equal(resultSource("custom-market"), "manual");
    const feed = await getResultFeed(from, to);
    assert.equal(feed.records.find(row => row.game === "delhi-bazar").resultNumber, "04");
    assert.equal(feed.records.find(row => row.game === "agra").resultNumber, "33");
    assert.deepEqual(feed.unavailableMarkets, []);
  } finally {
    Object.assign(mongoose, { connect: original.connect, createConnection: original.createConnection }); SiteContent.findOne = original.findOne;
  }
});
