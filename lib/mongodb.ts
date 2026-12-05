import mongoose from "mongoose";
import dns from "node:dns";

// The local resolver refuses Atlas SRV queries; use the working public resolvers.
dns.setServers(["1.1.1.1", "8.8.8.8"]);
dns.promises.setServers(["1.1.1.1", "8.8.8.8"]);

const MONGODB_URI = process.env.MONGODB_URI;

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  resultsPromise?: Promise<mongoose.Connection> | null;
};

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;    
}

const cache = global.mongooseCache ?? { conn: null, promise: null };
global.mongooseCache = cache;

export async function connectToDatabase() {
  if (!MONGODB_URI) return null;
  if (cache.conn) return cache.conn;

  cache.promise ??= mongoose.connect(MONGODB_URI, {
    bufferCommands: false,
    serverSelectionTimeoutMS: 5000,
  });
  try {
    cache.conn = await cache.promise;
  } catch (error) {
    cache.promise = null;
    throw error;
  }
  return cache.conn;
}

export async function connectToResultsDatabase(): Promise<mongoose.Connection> {
  const uri = process.env.EXTRA_GAMES_MONGODB_URI;
  if (!uri) throw new Error("EXTRA_GAMES_MONGODB_URI is not configured");
  cache.resultsPromise ??= mongoose.createConnection(uri, {
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 5000,
  }).asPromise().catch((error) => {
    cache.resultsPromise = null;
    throw error;
  });
  return cache.resultsPromise;
}
