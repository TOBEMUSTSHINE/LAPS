import type { Request, Response } from "express";
import mongoose from "mongoose";
import Article from "../models/article";
import { logActivity } from "../lib/activity";
import {
  asObjectId,
  idVariants,
  routeParam,
  userCollection,
} from "../lib/userRef";

type AuthorCard = { _id: string; name: string; image?: string | null };

function authorIdOf(raw: unknown): string {
  if (!raw) return "";
  if (typeof raw === "object" && raw !== null && "_id" in raw) {
    return String((raw as { _id: unknown })._id);
  }
  return String(raw);
}

async function attachAuthors<T extends { author?: unknown }>(
  articles: T[],
): Promise<(T & { author: AuthorCard | T["author"] })[]> {
  const ids = [
    ...new Set(
      articles
        .map((article) => authorIdOf(article.author))
        .filter((id) => Boolean(id) && mongoose.isValidObjectId(id)),
    ),
  ];

  if (!ids.length) {
    return articles as (T & { author: AuthorCard | T["author"] })[];
  }

  // Match both string and ObjectId _id forms used by Better Auth / Mongo.
  const queryIds = ids.flatMap((id) => idVariants(id));
  const users = await userCollection()
    .find(
      { _id: { $in: queryIds as mongoose.Types.ObjectId[] } },
      { projection: { name: 1, image: 1 } },
    )
    .toArray();

  const byId = new Map(
    users.map((user) => [
      String(user._id),
      {
        _id: String(user._id),
        name: String(user.name || "").trim() || "Unknown author",
        image: (user.image as string | null | undefined) ?? null,
      } satisfies AuthorCard,
    ]),
  );

  return articles.map((article) => {
    const id = authorIdOf(article.author);
    return {
      ...article,
      author: byId.get(id) ?? {
        _id: id || "unknown",
        name: "Unknown author",
        image: null,
      },
    };
  });
}

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);

const uniqueSlug = async (title: string) => {
  const base = slugify(title) || "article";
  let slug = base;
  let n = 2;
  while (await Article.exists({ slug })) {
    slug = `${base}-${n}`;
    n += 1;
  }
  return slug;
};

export const listPublished = async (req: Request, res: Response) => {
  try {
    const filter: Record<string, unknown> = { status: "published" };
    if (typeof req.query.tag === "string" && req.query.tag) {
      filter.tags = req.query.tag;
    }
    const articles = await Article.find(filter)
      .sort({ publishedAt: -1 })
      .select("-body")
      .limit(50)
      .lean();
    res.json(await attachAuthors(articles));
  } catch (error) {
    console.error("listPublished error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getBySlug = async (req: Request, res: Response) => {
  try {
    const article = await Article.findOne({
      slug: routeParam(req.params.slug),
      status: "published",
    }).lean();
    if (!article) return res.status(404).json({ message: "Article not found" });
    const [withAuthor] = await attachAuthors([article]);
    res.json(withAuthor);
  } catch (error) {
    console.error("getBySlug error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const listManage = async (_req: Request, res: Response) => {
  try {
    const articles = await Article.find().sort({ updatedAt: -1 }).limit(100);
    res.json(articles);
  } catch (error) {
    console.error("listManage error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const createArticle = async (req: Request, res: Response) => {
  try {
    const userId = asObjectId((req as any).user?.id);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const { title, excerpt, body, coverUrl, tags } = req.body ?? {};
    if (!title || !body) {
      return res.status(400).json({ message: "Title and body are required" });
    }
    const article = await Article.create({
      title,
      slug: await uniqueSlug(title),
      excerpt,
      body,
      coverUrl,
      tags: Array.isArray(tags) ? tags : [],
      author: userId,
      status: "draft",
    });
    res.status(201).json(article);
  } catch (error) {
    console.error("createArticle error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateArticle = async (req: Request, res: Response) => {
  try {
    const article = await Article.findById(routeParam(req.params.id));
    if (!article) return res.status(404).json({ message: "Article not found" });
    const { title, excerpt, body, coverUrl, tags } = req.body ?? {};
    if (typeof title === "string" && title && title !== article.title) {
      article.title = title;
      article.slug = await uniqueSlug(title);
    }
    if (typeof excerpt === "string") article.excerpt = excerpt;
    if (typeof body === "string") article.body = body;
    if (typeof coverUrl === "string") article.coverUrl = coverUrl;
    if (Array.isArray(tags)) article.tags = tags;
    await article.save();
    res.json(article);
  } catch (error) {
    console.error("updateArticle error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const publishArticle = async (req: Request, res: Response) => {
  try {
    const article = await Article.findById(routeParam(req.params.id));
    if (!article) return res.status(404).json({ message: "Article not found" });
    const publish = req.body?.publish !== false;
    article.status = publish ? "published" : "draft";
    article.publishedAt = publish ? article.publishedAt ?? new Date() : undefined;
    await article.save();
    await logActivity(
      (req as any).user.id,
      publish ? "Published article" : "Unpublished article",
      article.title,
    );
    res.json(article);
  } catch (error) {
    console.error("publishArticle error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteArticle = async (req: Request, res: Response) => {
  try {
    const article = await Article.findByIdAndDelete(routeParam(req.params.id));
    if (!article) return res.status(404).json({ message: "Article not found" });
    res.json({ message: "Article deleted" });
  } catch (error) {
    console.error("deleteArticle error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
