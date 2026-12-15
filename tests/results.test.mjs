import test from "node:test";
import assert from "node:assert/strict";
import { mergeLuckyResults, normalizeDatedResults, readLuckyResults, readExtraResults, mergeResultSources } from "../lib/shared-results.ts";
import { RESULT_GAMES } from "../lib/game-config.ts";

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
