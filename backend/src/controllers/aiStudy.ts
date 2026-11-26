import type { Request, Response } from "express";
import AiStudyMaterial, {
  isStudentVisibleStatus,
} from "../models/aiStudyMaterial";
import AiDocumentPage from "../models/aiDocumentPage";
import AiProcessingJob from "../models/aiProcessingJob";
import AiTopicLesson from "../models/aiTopicLesson";
import StudyProgress from "../models/studyProgress";
import {
  loadStudentAccessProfile,
  studentLevelMatchesMaterial,
} from "../lib/aiAccess";
import { enqueueProcessMaterial } from "../lib/processAiStudy";
import { deleteUploadThingUrl } from "../lib/uploadthingDelete";
import { isAcademicStaff } from "../lib/roles";
import { asObjectId, routeParam } from "../lib/userRef";

const actor = (req: Request) => asObjectId((req as any).user?.id);

const isStaff = (req: Request) =>
  isAcademicStaff((req as any).user?.role as string | undefined);

/** Staff bypass. Students must match the pack's academic level. */
const assertStudentLevelAccess = async (
  req: Request,
  res: Response,
  material: { academicLevel?: string | null },
) => {
  if (isStaff(req)) return true;
  const userId = String((req as any).user?.id || "");
  const profile = await loadStudentAccessProfile(userId);
  const level =
    (typeof profile?.academicLevel === "string"
      ? profile.academicLevel
      : null) ||
    ((req as any).user?.academicLevel as string | undefined);
  if (!studentLevelMatchesMaterial(level, material.academicLevel)) {
    res.status(403).json({
      message:
        "This study pack is for a different academic level than your profile",
    });
    return false;
  }
  return true;
};

export const uploadMaterial = async (req: Request, res: Response) => {
  try {
    const userId = actor(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    const { title, description, subject, academicLevel, fileUrl, mimeType, sourceText } =
      req.body ?? {};
    if (!title) return res.status(400).json({ message: "Title is required" });
    if (!fileUrl && !sourceText) {
      return res.status(400).json({ message: "A file URL or source text is required" });
    }

    const material = await AiStudyMaterial.create({
      title,
      description,
      subject,
      academicLevel,
      fileUrl,
      mimeType,
      sourceText,
      uploadedBy: userId,
      status: "uploaded",
      processingStep: "uploaded",
    });

    await enqueueProcessMaterial(material._id.toString());
    const refreshed = await AiStudyMaterial.findById(material._id);
    res.status(201).json(refreshed ?? material);
  } catch (error) {
    console.error("uploadMaterial error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const listMaterials = async (req: Request, res: Response) => {
  try {
    const filter: Record<string, unknown> = {};
    if (!isStaff(req)) {
      filter.status = { $in: ["ready", "published"] };
    } else if (typeof req.query.status === "string" && req.query.status) {
      filter.status = req.query.status;
    }
    // Staff may filter by query; students are always scoped to their profile level.
    if (isStaff(req) && typeof req.query.level === "string" && req.query.level) {
      filter.academicLevel = req.query.level;
    }
    if (typeof req.query.subject === "string" && req.query.subject) {
      filter.subject = req.query.subject;
    }
    let materials = await AiStudyMaterial.find(filter)
      .sort({ createdAt: -1 })
      .limit(200);

    if (!isStaff(req)) {
      const userId = String((req as any).user?.id || "");
      const profile = await loadStudentAccessProfile(userId);
      const level =
        (typeof profile?.academicLevel === "string"
          ? profile.academicLevel
          : null) ||
        ((req as any).user?.academicLevel as string | undefined);
      materials = materials.filter((row) =>
        studentLevelMatchesMaterial(level, row.academicLevel),
      );
    }

    res.json(materials.slice(0, 100));
  } catch (error) {
    console.error("listMaterials error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getMaterial = async (req: Request, res: Response) => {
  try {
    const material = await AiStudyMaterial.findById(routeParam(req.params.id));
    if (!material) return res.status(404).json({ message: "Material not found" });
    if (!isStaff(req) && !isStudentVisibleStatus(material.status)) {
      return res.status(404).json({ message: "Material not found" });
    }
    if (!(await assertStudentLevelAccess(req, res, material))) return;
    res.json(material);
  } catch (error) {
    console.error("getMaterial error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateMaterial = async (req: Request, res: Response) => {
  try {
    const material = await AiStudyMaterial.findById(routeParam(req.params.id));
    if (!material) return res.status(404).json({ message: "Material not found" });

    const {
      title,
      description,
      subject,
      academicLevel,
      topics,
    } = req.body ?? {};

    if (typeof title === "string" && title.trim()) material.title = title.trim();
    if (typeof description === "string") material.description = description;
    if (typeof subject === "string") material.subject = subject;
    if (typeof academicLevel === "string") material.academicLevel = academicLevel;

    if (Array.isArray(topics)) {
      material.topics = topics
        .filter(
          (topic: unknown) =>
            topic &&
            typeof topic === "object" &&
            typeof (topic as { title?: unknown }).title === "string" &&
            String((topic as { title: string }).title).trim(),
        )
        .map((topic: Record<string, unknown>, index: number) => ({
          id:
            typeof topic.id === "string" && topic.id
              ? topic.id
              : material.topics[index]?.id,
          title: String(topic.title).trim(),
          summary: typeof topic.summary === "string" ? topic.summary : "",
          keyPoints: Array.isArray(topic.keyPoints)
            ? topic.keyPoints.filter((p): p is string => typeof p === "string")
            : [],
          parentId:
            typeof topic.parentId === "string" || topic.parentId === null
              ? (topic.parentId as string | null)
              : null,
          order: typeof topic.order === "number" ? topic.order : index,
          learningObjectives: Array.isArray(topic.learningObjectives)
            ? topic.learningObjectives.filter(
                (p): p is string => typeof p === "string",
              )
            : [],
          detailedExplanation:
            typeof topic.detailedExplanation === "string"
              ? topic.detailedExplanation
              : "",
          sourcePages: Array.isArray(topic.sourcePages)
            ? topic.sourcePages.filter((n): n is number => typeof n === "number")
            : [],
          sourceExcerpts: Array.isArray(topic.sourceExcerpts)
            ? topic.sourceExcerpts.filter(
                (p): p is string => typeof p === "string",
              )
            : [],
        }));
    }

    await material.save();
    res.json(material);
  } catch (error) {
    console.error("updateMaterial error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const publishMaterial = async (req: Request, res: Response) => {
  try {
    const userId = actor(req);
    const material = await AiStudyMaterial.findById(routeParam(req.params.id));
    if (!material) return res.status(404).json({ message: "Material not found" });

    if (!material.topics.length) {
      return res.status(400).json({
        message: "Cannot publish a material with no topics",
      });
    }

    // awaiting_review (new pipeline), ready (legacy), or republish of published.
    if (
      material.status !== "awaiting_review" &&
      material.status !== "ready" &&
      material.status !== "published"
    ) {
      return res.status(400).json({
        message: `Cannot publish from status "${material.status}". Wait for awaiting_review.`,
      });
    }

    const readyLessons = await AiTopicLesson.countDocuments({
      material: material._id,
      status: "ready",
    });
    if (readyLessons === 0 && material.status !== "ready") {
      return res.status(400).json({
        message:
          "Cannot publish until at least one topic lesson is ready for review",
      });
    }

    material.status = "published";
    material.processingStep = "published";
    material.publishedAt = new Date();
    material.reviewedBy = userId ?? null;
    material.reviewedAt = new Date();
    material.error = "";
    await material.save();
    res.json(material);
  } catch (error) {
    console.error("publishMaterial error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const unpublishMaterial = async (req: Request, res: Response) => {
  try {
    const userId = actor(req);
    const material = await AiStudyMaterial.findById(routeParam(req.params.id));
    if (!material) return res.status(404).json({ message: "Material not found" });

    if (!isStudentVisibleStatus(material.status)) {
      return res.status(400).json({
        message: "Material is not currently published",
      });
    }

    material.status = "awaiting_review";
    material.processingStep = "awaiting_review";
    material.publishedAt = null;
    material.reviewedBy = userId ?? null;
    material.reviewedAt = new Date();
    await material.save();
    res.json(material);
  } catch (error) {
    console.error("unpublishMaterial error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const reprocessMaterial = async (req: Request, res: Response) => {
  try {
    const material = await AiStudyMaterial.findById(routeParam(req.params.id));
    if (!material) return res.status(404).json({ message: "Material not found" });

    material.error = "";
    material.processingStep = "queued";
    await material.save();
    await enqueueProcessMaterial(material._id.toString());
    const refreshed = await AiStudyMaterial.findById(material._id);
    res.json(refreshed ?? material);
  } catch (error) {
    console.error("reprocessMaterial error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteMaterial = async (req: Request, res: Response) => {
  try {
    const materialId = routeParam(req.params.id);
    const material = await AiStudyMaterial.findById(materialId);
    if (!material) return res.status(404).json({ message: "Material not found" });

    const fileUrl = material.fileUrl;

    await Promise.all([
      AiProcessingJob.updateMany(
        {
          material: materialId,
          status: { $in: ["pending", "running"] },
        },
        {
          $set: {
            status: "failed",
            lastError: "Material deleted",
            lockedAt: null,
          },
        },
      ),
      AiDocumentPage.deleteMany({ material: materialId }),
      AiTopicLesson.deleteMany({ material: materialId }),
      StudyProgress.deleteMany({ material: materialId }),
      AiProcessingJob.deleteMany({ material: materialId }),
    ]);

    await AiStudyMaterial.findByIdAndDelete(materialId);
    await deleteUploadThingUrl(fileUrl);

    res.json({ message: "Material deleted", _id: materialId });
  } catch (error) {
    console.error("deleteMaterial error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getMaterialPages = async (req: Request, res: Response) => {
  try {
    const material = await AiStudyMaterial.findById(routeParam(req.params.id));
    if (!material) return res.status(404).json({ message: "Material not found" });
    if (!isStaff(req) && !isStudentVisibleStatus(material.status)) {
      return res.status(404).json({ message: "Material not found" });
    }
    if (!(await assertStudentLevelAccess(req, res, material))) return;

    // Students with AI access may read page text for published packs
    // so topic page-references can open the source reader.
    const pages = await AiDocumentPage.find({ material: material._id }).sort({
      pageNumber: 1,
    });
    res.json(pages);
  } catch (error) {
    console.error("getMaterialPages error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const listTopicLessons = async (req: Request, res: Response) => {
  try {
    const material = await AiStudyMaterial.findById(routeParam(req.params.id));
    if (!material) return res.status(404).json({ message: "Material not found" });
    if (!isStaff(req) && !isStudentVisibleStatus(material.status)) {
      return res.status(404).json({ message: "Material not found" });
    }
    if (!(await assertStudentLevelAccess(req, res, material))) return;

    const lessons = await AiTopicLesson.find({ material: material._id })
      .select(
        isStaff(req)
          ? undefined
          : "topicId topicTitle status overview sourcePages sourceGaps generatedAt updatedAt",
      )
      .sort({ updatedAt: -1 });
    res.json(lessons);
  } catch (error) {
    console.error("listTopicLessons error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getTopicLesson = async (req: Request, res: Response) => {
  try {
    const materialId = routeParam(req.params.id);
    const topicId = routeParam(req.params.topicId);
    if (!materialId || !topicId) {
      return res.status(400).json({ message: "Material and topic are required" });
    }
    const material = await AiStudyMaterial.findById(materialId);
    if (!material) return res.status(404).json({ message: "Material not found" });
    if (!isStaff(req) && !isStudentVisibleStatus(material.status)) {
      return res.status(404).json({ message: "Material not found" });
    }
    if (!(await assertStudentLevelAccess(req, res, material))) return;

    const outline = material.topics.find((topic) => topic.id === topicId);
    if (!outline) {
      return res.status(404).json({ message: "Topic not found on this material" });
    }

    let lesson = await AiTopicLesson.findOne({
      material: materialId,
      topicId,
    });

    // Older packs may have an outline without a lesson shell yet.
    if (!lesson) {
      lesson = await AiTopicLesson.findOneAndUpdate(
        { material: materialId, topicId },
        {
          $setOnInsert: {
            material: materialId,
            topicId,
            topicTitle: outline.title,
            status: "pending",
            sourcePages: outline.sourcePages || [],
          },
        },
        { upsert: true, returnDocument: "after" },
      );
      if (isStaff(req)) {
        try {
          const AiProcessingJob = (await import("../models/aiProcessingJob"))
            .default;
          const alreadyQueued = await AiProcessingJob.exists({
            material: materialId,
            topicId,
            type: "enrich_topic",
            status: { $in: ["pending", "running"] },
          });
          if (!alreadyQueued) {
            const { enqueueEnrichTopics } = await import(
              "../lib/aiStudy/enqueue"
            );
            await enqueueEnrichTopics(materialId, [topicId]);
          }
        } catch (enqueueError) {
          console.warn("getTopicLesson enqueue enrich:", enqueueError);
        }
      }
    }

    if (!lesson) {
      return res.status(404).json({ message: "Topic lesson not found" });
    }

    // Students may open the learning route for non-ready lessons to see
    // a clear “still preparing” state (content itself stays gated in the UI).
    res.json({
      material: {
        _id: material._id,
        title: material.title,
        subject: material.subject,
        academicLevel: material.academicLevel,
        status: material.status,
        fileUrl: material.fileUrl,
        topics: material.topics.map((topic) => ({
          id: topic.id,
          title: topic.title,
          order: topic.order,
          sourcePages: topic.sourcePages,
        })),
      },
      outline: outline ?? null,
      lesson,
    });
  } catch (error) {
    console.error("getTopicLesson error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const adminQueue = async (_req: Request, res: Response) => {
  try {
    const [counts, recentJobs, awaiting] = await Promise.all([
      AiStudyMaterial.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      AiProcessingJob.find()
        .sort({ createdAt: -1 })
        .limit(20)
        .populate("material", "title status"),
      AiStudyMaterial.find({ status: "awaiting_review" })
        .sort({ updatedAt: -1 })
        .limit(20)
        .select("title subject academicLevel status topics error updatedAt"),
    ]);

    const byStatus: Record<string, number> = {};
    for (const row of counts) {
      byStatus[String(row._id)] = row.count;
    }

    res.json({
      byStatus,
      awaitingReview: awaiting,
      recentJobs,
      totals: {
        uploaded: Object.values(byStatus).reduce((a, b) => a + b, 0),
        published: (byStatus.published ?? 0) + (byStatus.ready ?? 0),
        awaiting_review: byStatus.awaiting_review ?? 0,
        processing:
          (byStatus.uploaded ?? 0) +
          (byStatus.queued ?? 0) +
          (byStatus.extracting ?? 0) +
          (byStatus.analysing ?? 0) +
          (byStatus.indexing ?? 0) +
          (byStatus.processing ?? 0),
        failed: byStatus.failed ?? 0,
      },
    });
  } catch (error) {
    console.error("adminQueue error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const saveProgress = async (req: Request, res: Response) => {
  try {
    const userId = actor(req);
    const materialId = asObjectId(routeParam(req.params.id));
    if (!userId || !materialId) {
      return res.status(400).json({ message: "Invalid material" });
    }
    const material = await AiStudyMaterial.findById(materialId);
    if (!material || !isStudentVisibleStatus(material.status)) {
      return res.status(404).json({ message: "Material not found" });
    }
    if (!(await assertStudentLevelAccess(req, res, material))) return;

    const completedTopics = Array.isArray(req.body?.completedTopics)
      ? req.body.completedTopics.filter((item: unknown) => typeof item === "string")
      : [];
    const known = new Set(material.topics.map((topic) => topic.title));
    const cleaned = completedTopics.filter((title: string) => known.has(title));
    const percent = material.topics.length
      ? Math.round((cleaned.length / material.topics.length) * 100)
      : 0;

    const progress = await StudyProgress.findOneAndUpdate(
      { user: userId, material: materialId },
      {
        $set: {
          completedTopics: cleaned,
          lastTopic: typeof req.body?.lastTopic === "string" ? req.body.lastTopic : undefined,
          percent,
        },
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
    );
    res.json(progress);
  } catch (error) {
    console.error("saveProgress error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getProgress = async (req: Request, res: Response) => {
  try {
    const userId = actor(req);
    const materialId = asObjectId(routeParam(req.params.id));
    if (!userId || !materialId) {
      return res.status(400).json({ message: "Invalid material" });
    }
    const material = await AiStudyMaterial.findById(materialId);
    if (!material || !isStudentVisibleStatus(material.status)) {
      return res.status(404).json({ message: "Material not found" });
    }
    if (!(await assertStudentLevelAccess(req, res, material))) return;

    const progress = await StudyProgress.findOne({
      user: userId,
      material: materialId,
    });
    res.json(
      progress ?? {
        user: userId,
        material: materialId,
        completedTopics: [],
        percent: 0,
      },
    );
  } catch (error) {
    console.error("getProgress error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
