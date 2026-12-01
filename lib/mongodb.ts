import mongoose from "mongoose";
import dns from "node:dns";

// MongoDB Atlas SRV lookups need working DNS resolvers in this environment.
dns.setServers(["8.8.8.8", "1.1.1.1"]);
const MONGODB_URI = process.env.MONGODB_URI;

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  extraPromise?: Promise<mongoose.Connection> | null;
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
  });
  try {
    cache.conn = await cache.promise;
  } catch (error) {
    cache.promise = null;
    throw error;
  }
  return cache.conn;
}

export async function connectToExtraDatabase(): Promise<mongoose.Connection> {
  const uri = process.env.EXTRA_GAMES_MONGODB_URI;
  if (!uri) throw new Error("EXTRA_GAMES_MONGODB_URI is not configured");
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
  dns.promises.setServers(["8.8.8.8", "1.1.1.1"]);
  cache.extraPromise ??= mongoose.createConnection(uri, {
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 5000,
  }).asPromise().catch((error) => {
    cache.extraPromise = null;
    throw error;
  });
  return cache.extraPromise;
}
