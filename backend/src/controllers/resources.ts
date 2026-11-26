import type { Request, Response } from "express";
import LearningResource from "../models/learningResource";
import { escapeRegex } from "../lib/nigerianPhone";
import { asObjectId, routeParam } from "../lib/userRef";

const actor = (req: Request) => asObjectId((req as any).user?.id);

export const listResources = async (req: Request, res: Response) => {
  try {
    const userId = actor(req);
    const filter: Record<string, unknown> = {};
    if (typeof req.query.level === "string" && req.query.level) {
      filter.academicLevel = req.query.level.slice(0, 64);
    }
    if (typeof req.query.subject === "string" && req.query.subject) {
      filter.subject = req.query.subject.slice(0, 64);
    }
    if (typeof req.query.q === "string" && req.query.q.trim()) {
      const q = escapeRegex(req.query.q.trim().slice(0, 64));
      filter.title = { $regex: q, $options: "i" };
    }
    if (req.query.bookmarked === "true" && userId) {
      filter.bookmarks = userId;
    }

    const resources = await LearningResource.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    res.json(
      resources.map((item) => ({
        ...item,
        bookmarked: userId
          ? item.bookmarks.some((id) => String(id) === String(userId))
          : false,
      })),
    );
  } catch (error) {
    console.error("listResources error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getResource = async (req: Request, res: Response) => {
  try {
    const resource = await LearningResource.findById(routeParam(req.params.id)).lean();
    if (!resource) return res.status(404).json({ message: "Resource not found" });
    const userId = actor(req);
    res.json({
      ...resource,
      bookmarked: userId
        ? resource.bookmarks.some((id) => String(id) === String(userId))
        : false,
    });
  } catch (error) {
    console.error("getResource error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const createResource = async (req: Request, res: Response) => {
  try {
    const userId = actor(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const { title, description, subject, courseCode, academicLevel, fileUrl, fileType, visibility } =
      req.body ?? {};
    if (!title) return res.status(400).json({ message: "Title is required" });

    const resource = await LearningResource.create({
      title,
      description,
      subject,
      courseCode,
      academicLevel,
      fileUrl,
      fileType,
      visibility: visibility === "public" ? "public" : "members",
      uploadedBy: userId,
    });
    res.status(201).json(resource);
  } catch (error) {
    console.error("createResource error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateResource = async (req: Request, res: Response) => {
  try {
    const allowed = [
      "title",
      "description",
      "subject",
      "courseCode",
      "academicLevel",
      "fileUrl",
      "fileType",
      "visibility",
    ];
    const patch: Record<string, unknown> = {};
    for (const key of allowed) {
      if (req.body?.[key] !== undefined) patch[key] = req.body[key];
    }
    const resource = await LearningResource.findByIdAndUpdate(
      routeParam(req.params.id),
      patch,
      { returnDocument: "after" },
    );
    if (!resource) return res.status(404).json({ message: "Resource not found" });
    res.json(resource);
  } catch (error) {
    console.error("updateResource error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteResource = async (req: Request, res: Response) => {
  try {
    const resource = await LearningResource.findByIdAndDelete(routeParam(req.params.id));
    if (!resource) return res.status(404).json({ message: "Resource not found" });
    const { deleteUploadThingUrl } = await import("../lib/uploadthingDelete");
    await deleteUploadThingUrl(resource.fileUrl);
    res.json({ message: "Resource deleted" });
  } catch (error) {
    console.error("deleteResource error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const toggleBookmark = async (req: Request, res: Response) => {
  try {
    const userId = actor(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const resource = await LearningResource.findById(routeParam(req.params.id));
    if (!resource) return res.status(404).json({ message: "Resource not found" });

    const already = resource.bookmarks.some((id) => String(id) === String(userId));
    const updated = await LearningResource.findByIdAndUpdate(
      resource._id,
      already ? { $pull: { bookmarks: userId } } : { $addToSet: { bookmarks: userId } },
      { returnDocument: "after" },
    );
    res.json({ bookmarked: !already, resource: updated });
  } catch (error) {
    console.error("toggleBookmark error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
