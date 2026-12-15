// Diagnostic only: raw MongoDB reads, no models, indexes, scraping, or writes.
import nextEnv from "@next/env";
import mongoose from "mongoose";
import dns from "node:dns";
import { createHash } from "node:crypto";

const quiet = { info() {}, error() {} };
const local = { ...nextEnv.loadEnvConfig(process.cwd(), false, quiet, true).combinedEnv };
nextEnv.resetEnv();
const lucky = { ...nextEnv.loadEnvConfig(process.argv[2], false, quiet, true).combinedEnv };
dns.setServers(["1.1.1.1", "8.8.8.8"]);
dns.promises.setServers(["1.1.1.1", "8.8.8.8"]);
const sources = {
  siteContent: local.MONGODB_URI,
  siteLucky: local.LUCKY_MONGODB_URI,
  siteExtra: local.EXTRA_GAMES_MONGODB_URI,
  luckyMain: lucky.MONGODB_URI,
  luckyExtra: lucky.EXTRA_GAMES_MONGODB_URI || lucky.SATTA_KING_FAST_MONGODB_URI,
  luckyHistory: lucky.TARGET_MONGODB_URI,
};
function identity(uri) {
  if (!uri) return null;
  const url = new URL(uri.replace(/^mongodb(?:\+srv)?:/, "https:"));
  return createHash("sha256").update(url.host.toLowerCase() + url.pathname).digest("hex").slice(0, 16);
}
const report = { at: new Date().toISOString(), identities: Object.fromEntries(Object.entries(sources).map(([k, v]) => [k, identity(v)])), databases: {} };
const inspected = new Map();
for (const [label, uri] of Object.entries(sources)) {
  if (!uri) continue;
  const id = identity(uri);
  if (inspected.has(id)) { report.databases[label] = { sameAs: inspected.get(id) }; continue; }
  const client = new mongoose.mongo.MongoClient(uri, { serverSelectionTimeoutMS: 8000, connectTimeoutMS: 8000, monitorCommands: true });
  const commands = new Set();
  client.on("commandStarted", event => commands.add(event.commandName));
  try {
    await client.connect();
    const db = client.db();
    const collections = (await db.listCollections({}, { nameOnly: true }).toArray()).map(c => c.name);
    const data = { database: db.databaseName, collections, samples: {}, history: {}, commands: [] };
    for (const collection of ["games", "cities", "results", "gameresults", "externalgames", "lucky_website_results"]) {
      if (!collections.includes(collection)) continue;
      const projection = collection === "games" || collection === "cities"
        ? { name: 1, code: 1, resultTime: 1, isActive: 1 }
        : { game: 1, date: 1, resultDate: 1, result: 1, resultNumber: 1, name: 1, todayResult: 1, yesterdayResult: 1, source: 1, fetchedAt: 1, updatedAt: 1, migrationSource: 1 };
      data.samples[collection] = await db.collection(collection).find({}, { projection }).sort({ updatedAt: -1, _id: -1 }).limit(collection === "games" || collection === "cities" ? 100 : 24).maxTimeMS(8000).toArray();
      if (collection === "lucky_website_results" || (collection === "results" && label === "siteLucky")) {
        data.history[collection] = await db.collection(collection).aggregate([
          { $group: { _id: "$game", records: { $sum: 1 }, firstDate: { $min: "$date" }, lastDate: { $max: "$date" } } },
          { $sort: { _id: 1 } },
        ], { maxTimeMS: 8000 }).toArray();
      }
    }
    data.commands = [...commands];
    report.databases[label] = data;
    inspected.set(id, label);
  } catch (error) {
    // Driver errors can include connection details; report only the error class.
    report.databases[label] = { error: error.name };
  } finally { await client.close(); }
}
console.log(JSON.stringify(report, null, 2));
