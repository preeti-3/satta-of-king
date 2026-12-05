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
    faqs: [{ question: String, answer: String }],
    reviews: [
      {
        name: String,
        location: String,
        quote: String,
        rating: Number,
      },
    ],
    updatedAtLabel: String,
  },
  { timestamps: true },
);

export const SiteContent =
  mongoose.models.SiteContent || mongoose.model("SiteContent", SiteContentSchema);
