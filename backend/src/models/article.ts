import mongoose, { Schema, Document } from "mongoose";

export interface IArticle extends Document {
  title: string;
  slug: string;
  excerpt?: string;
  body: string;
  coverUrl?: string;
  tags: string[];
  author: mongoose.Types.ObjectId;
  status: "draft" | "published";
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ArticleSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    excerpt: { type: String },
    body: { type: String, required: true },
    coverUrl: { type: String },
    tags: [{ type: String }],
    author: { type: Schema.Types.ObjectId, ref: "user", required: true },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },
    publishedAt: { type: Date },
  },
  { timestamps: true },
);

export default mongoose.model<IArticle>("Article", ArticleSchema);
