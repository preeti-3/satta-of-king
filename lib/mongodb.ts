import { isAffectedMongoUri } from "./targetMongo.mjs";
import mongoose from "mongoose";
import dns from "node:dns";

// The local resolver refuses Atlas SRV queries; use the working public resolvers.
dns.setServers(["1.1.1.1", "8.8.8.8"]);
dns.promises.setServers(["1.1.1.1", "8.8.8.8"]);

const MONGODB_URI = process.env.MONGODB_URI;

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  feedPromises?: Record<string, Promise<mongoose.Connection>>;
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
    ...(isAffectedMongoUri(MONGODB_URI) ? { maxPoolSize: 3, minPoolSize: 0, maxIdleTimeMS: 60_000, waitQueueTimeoutMS: 10_000 } : {}),
    autoIndex: false,
    autoCreate: false,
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

export async function connectToResultsDatabase(source: "extra" | "lucky" = "extra"): Promise<mongoose.Connection> {
  const variable = source === "lucky" ? "LUCKY_MONGODB_URI" : "EXTRA_GAMES_MONGODB_URI";
  const uri = process.env[variable];
  if (!uri) throw new Error(`${variable} is not configured`);
  if (isAffectedMongoUri(uri) && uri === MONGODB_URI) {
    await connectToDatabase();
    return mongoose.connection;
  }
  const cacheKey = isAffectedMongoUri(uri) ? uri : source;
  cache.feedPromises ??= {};
  cache.feedPromises[cacheKey] ??= mongoose.createConnection(uri, {
    autoIndex: false,
    autoCreate: false,
    ...(isAffectedMongoUri(uri) ? { maxPoolSize: 3, minPoolSize: 0, maxIdleTimeMS: 60_000, waitQueueTimeoutMS: 10_000 } : { maxPoolSize: 5 }),
    serverSelectionTimeoutMS: 5000,
  }).asPromise().catch((error) => {
    delete cache.feedPromises![cacheKey];
    throw error;
  });
  return cache.feedPromises[cacheKey]!;
}
