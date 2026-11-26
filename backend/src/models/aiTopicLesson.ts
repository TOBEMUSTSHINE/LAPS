import mongoose, { Schema, Document } from "mongoose";

export type TopicLessonStatus =
  | "pending"
  | "generating"
  | "ready"
  | "failed";

export interface ITopicSubtopic {
  id: string;
  title: string;
  explanation: string;
  sourcePages: number[];
  sourceExcerpts: string[];
  order: number;
  grounded: boolean;
}

export interface ITopicTerminology {
  term: string;
  definition: string;
}

export interface ITopicFurtherLearning {
  relatedTopicIds: string[];
  relatedSubtopics: string[];
  prerequisites: string[];
  librarySuggestions: Array<{
    title: string;
    reason: string;
    resourceId?: string | null;
    type: "library" | "related_topic" | "prerequisite" | "other";
  }>;
}

export interface ITopicExamIntelligence {
  disclaimer: string;
  observedPatterns: string[];
  likelyFormats: string[];
  conceptsHistoricallyExamined: string[];
  answeringApproaches: string[];
  practice: {
    mcqs: Array<{
      prompt: string;
      options: string[];
      correctIndex: number;
      explanation: string;
    }>;
    shortAnswer: Array<{
      prompt: string;
      modelAnswer: string;
      tips: string;
    }>;
    essay: Array<{
      prompt: string;
      outline: string[];
      tips: string;
    }>;
  };
}

export interface IKnowledgeCheckQuestion {
  id: string;
  type: "mcq" | "short" | "apply";
  prompt: string;
  options?: string[];
  correctIndex?: number;
  answer: string;
  explanation: string;
  skill: "comprehension" | "application" | "critical";
}

export interface IAiTopicLesson extends Document {
  material: mongoose.Types.ObjectId;
  topicId: string;
  topicTitle: string;
  status: TopicLessonStatus;
  overview: {
    introduction: string;
    whatItCovers: string;
    whyItMatters: string;
    courseRelevance: string;
  };
  subtopics: ITopicSubtopic[];
  explanations: {
    progressiveBody: string;
    terminology: ITopicTerminology[];
  };
  keyInsights: {
    criticalConcepts: string[];
    definitions: string[];
    relationships: string[];
    commonConfusions: string[];
  };
  furtherLearning: ITopicFurtherLearning;
  examIntelligence: ITopicExamIntelligence;
  knowledgeCheck: {
    questions: IKnowledgeCheckQuestion[];
  };
  sourceGaps: string[];
  sourcePages: number[];
  error?: string;
  generatedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const SubtopicSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    explanation: { type: String, default: "" },
    sourcePages: [{ type: Number }],
    sourceExcerpts: [{ type: String }],
    order: { type: Number, default: 0 },
    grounded: { type: Boolean, default: true },
  },
  { _id: false },
);

const AiTopicLessonSchema = new Schema(
  {
    material: {
      type: Schema.Types.ObjectId,
      ref: "AiStudyMaterial",
      required: true,
      index: true,
    },
    topicId: { type: String, required: true, index: true },
    topicTitle: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "generating", "ready", "failed"],
      default: "pending",
      index: true,
    },
    overview: {
      introduction: { type: String, default: "" },
      whatItCovers: { type: String, default: "" },
      whyItMatters: { type: String, default: "" },
      courseRelevance: { type: String, default: "" },
    },
    subtopics: { type: [SubtopicSchema], default: [] },
    explanations: {
      progressiveBody: { type: String, default: "" },
      terminology: {
        type: [
          {
            term: String,
            definition: String,
          },
        ],
        default: [],
      },
    },
    keyInsights: {
      criticalConcepts: { type: [String], default: [] },
      definitions: { type: [String], default: [] },
      relationships: { type: [String], default: [] },
      commonConfusions: { type: [String], default: [] },
    },
    furtherLearning: {
      relatedTopicIds: { type: [String], default: [] },
      relatedSubtopics: { type: [String], default: [] },
      prerequisites: { type: [String], default: [] },
      librarySuggestions: {
        type: [
          {
            title: String,
            reason: String,
            resourceId: { type: String, default: null },
            type: {
              type: String,
              enum: ["library", "related_topic", "prerequisite", "other"],
              default: "other",
            },
          },
        ],
        default: [],
      },
    },
    examIntelligence: {
      disclaimer: {
        type: String,
        default:
          "Practice items are AI-generated study aids, not guaranteed exam questions. Observed patterns are only listed when supported by available past-question data.",
      },
      observedPatterns: { type: [String], default: [] },
      likelyFormats: { type: [String], default: [] },
      conceptsHistoricallyExamined: { type: [String], default: [] },
      answeringApproaches: { type: [String], default: [] },
      practice: {
        mcqs: {
          type: [
            {
              prompt: String,
              options: [String],
              correctIndex: Number,
              explanation: String,
            },
          ],
          default: [],
        },
        shortAnswer: {
          type: [
            {
              prompt: String,
              modelAnswer: String,
              tips: String,
            },
          ],
          default: [],
        },
        essay: {
          type: [
            {
              prompt: String,
              outline: [String],
              tips: String,
            },
          ],
          default: [],
        },
      },
    },
    knowledgeCheck: {
      questions: {
        type: [
          {
            id: String,
            type: {
              type: String,
              enum: ["mcq", "short", "apply"],
              default: "mcq",
            },
            prompt: String,
            options: [String],
            correctIndex: Number,
            answer: String,
            explanation: String,
            skill: {
              type: String,
              enum: ["comprehension", "application", "critical"],
              default: "comprehension",
            },
          },
        ],
        default: [],
      },
    },
    sourceGaps: { type: [String], default: [] },
    sourcePages: { type: [Number], default: [] },
    error: { type: String, default: "" },
    generatedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

AiTopicLessonSchema.index({ material: 1, topicId: 1 }, { unique: true });

export default mongoose.model<IAiTopicLesson>(
  "AiTopicLesson",
  AiTopicLessonSchema,
);
