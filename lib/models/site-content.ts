import mongoose, { Schema } from "mongoose";

const SiteContentSchema = new Schema(
  {
    key: { type: String, unique: true, default: "homepage" },
    hero: {
      title: String,
      description: String,
    },
    seo: {
      title: String,
      description: String,
      keywords: String,
      image: String,
    },
    contact: {
      khaiwalName: String,
      paymentNumber: String,
      whatsappNumber: String,
      headline: String,
      paymentOptions: String,
      jodiRate: String,
      harufRate: String,
      note: String,
    },
    content: {
      title: String,
      body: [String],
    },
    markets: [{ _id: false, key: String, name: String, time: String, showOnHome: Boolean }],
    sections: [{ _id: false, id: String, title: String, body: [String] }],
    disclaimer: { title: String, body: [String], policyLabel: String },
    khaiwalSchedule: [{ _id: false, name: String, time: String }],
    faqs: [{ question: String, answer: String }],
    reviews: [
      {
        name: String,
        location: String,
        quote: String,
        rating: Number,
      },
    ],
  },
  { timestamps: true },
);

export const SiteContent =
  mongoose.models.SiteContent || mongoose.model("SiteContent", SiteContentSchema);
