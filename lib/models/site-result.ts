import { Schema } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";

const schema = new Schema({
  game: { type: String, required: true, lowercase: true, trim: true },
  date: { type: String, required: true },
  resultNumber: { type: String, required: true },
}, { timestamps: true });
schema.index({ game: 1, date: 1 });
schema.index({ date: 1 });

export async function getSiteResultModel() {
  const connection = await connectToDatabase();
  if (!connection) throw new Error("MONGODB_URI is not configured");
  return connection.models.SiteResult || connection.model("SiteResult", schema, "results");
}
