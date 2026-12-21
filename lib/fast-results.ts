import { connectToDatabase } from "./mongodb";
import { unstable_cache } from "next/cache";
import { FAST_RESULTS_URL, parseFastResults, type FastSnapshot } from "./fast-results-parser";

const SNAPSHOT_ID = "satta-king-fast";
type StoredSnapshot = FastSnapshot & { _id: string };

export async function fetchFastResults(): Promise<FastSnapshot> {
  const response = await fetch(FAST_RESULTS_URL, {
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
    headers: { Accept: "text/html", "User-Agent": "SattaOfKing-Results/1.0" },
  });
  if (!response.ok || !response.body) throw new Error("Result source unavailable");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let html = "";
  let bytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 2_000_000) throw new Error("Result source exceeds size limit");
      html += decoder.decode(value, { stream: true });
    }
    html += decoder.decode();
  } finally {
    await reader.cancel();
  }
  const snapshot = parseFastResults(html);
  const age = Date.now() - new Date(snapshot.sourceUpdatedAt).getTime();
  if (age < -300000 || age > 36 * 60 * 60 * 1000) throw new Error("Result source has an outdated or invalid date");
  return snapshot;
}

export async function syncFastResults() {
  const db = await connectToDatabase();
  if (!db) throw new Error("Site database is not configured");
  const collection = db.connection.collection<StoredSnapshot>("live_result_snapshots");
  const snapshot = await fetchFastResults();
  const previous = await collection.findOne({ _id: SNAPSHOT_ID });
  // Reject likely partial upstream pages rather than replacing a complete board.
  if (previous && snapshot.games.length < previous.games.length * 0.8) throw new Error("Incomplete result source; previous snapshot retained");
  let saved = false;
  try {
    const result = await collection.updateOne({
      _id: SNAPSHOT_ID,
      $or: [{ sourceUpdatedAt: { $lte: snapshot.sourceUpdatedAt } }, { sourceUpdatedAt: { $exists: false } }],
    }, { $set: snapshot }, { upsert: true });
    saved = Boolean(result.matchedCount || result.upsertedCount);
  } catch (error) {
    // A slower overlapping job must never overwrite a newer snapshot.
    if (!(error && typeof error === "object" && "code" in error && error.code === 11000)) throw error;
  }
  return { games: snapshot.games.length, sourceUpdatedAt: snapshot.sourceUpdatedAt, saved };
}

const getInitialFastResults = unstable_cache(fetchFastResults, ["fast-results-initial-board"], { revalidate: 60 });

export async function getFastResults(): Promise<{ snapshot: FastSnapshot | null; unavailable: boolean }> {
  try {
    const db = await connectToDatabase();
    const saved = await db?.connection.collection<StoredSnapshot>("live_result_snapshots").findOne({ _id: SNAPSHOT_ID });
    if (saved) {
      // Return plain serializable data to the client; keep MongoDB metadata private.
      const { date, yesterdayDate, fetchedAt, sourceUpdatedAt, games } = saved;
      return { snapshot: { date, yesterdayDate, fetchedAt, sourceUpdatedAt, games }, unavailable: false };
    }
  } catch {
    // A first visit may still read the public source while database access recovers.
  }
  try {
    return { snapshot: await getInitialFastResults(), unavailable: false };
  } catch {
    return { snapshot: null, unavailable: true };
  }
}
