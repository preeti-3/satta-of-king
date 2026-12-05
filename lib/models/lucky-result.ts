import { Schema } from "mongoose";
import { connectToResultsDatabase } from "@/lib/mongodb";

const LuckyResultSchema = new Schema(
  {
    game: { type: String, required: true, lowercase: true, trim: true },
    date: { type: String, required: true },
    resultNumber: { type: String, required: true },
    waitingGame: { type: String, default: "" },
  },
  { timestamps: true },
);

LuckyResultSchema.index({ game: 1, date: 1 });
LuckyResultSchema.index({ date: 1 });

export async function getLuckyResultModel() {
  const connection = await connectToResultsDatabase();
  return connection.models.LuckyResult || connection.model("LuckyResult", LuckyResultSchema, "results");
}
