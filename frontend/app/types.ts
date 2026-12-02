export type Role =
  | "all"
  | "admin"
  | "student"
  | "superadmin"
  | "dues_admin"
  | "finance_secretary"
  | "election_admin"
  | "electoral_commissioner"
  | "academic_admin"
  | "academic_officer"
  | "content_editor"
  | "editor_in_chief"
  | "chat_moderator";

export const LAPS_ADMIN_ROLES: Role[] = [
  "admin",
  "superadmin",
  "dues_admin",
  "finance_secretary",
  "election_admin",
  "electoral_commissioner",
  "academic_admin",
  "academic_officer",
  "content_editor",
  "editor_in_chief",
  "chat_moderator",
];

/** Membership lifecycle. Auth bans use `banned` separately (timed via Better Auth). */
export type UserStatus =
  | "active"
  | "graduated"
  | "on_leave"
  | "suspended"
  | "withdrawn"
  | "resigned";

export const USER_STATUSES: UserStatus[] = [
  "active",
  "graduated",
  "on_leave",
  "suspended",
  "withdrawn",
  "resigned",
];

export interface User {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
  status: UserStatus;
  banned: boolean;
  phone?: string;
  /** ISO date YYYY-MM-DD */
  birthday?: string | null;
  academicLevel?: string;
  department?: string;
  matricNumber?: string;
  matricStatus?: "provisional" | "verified" | string;
  isProvisional?: boolean;
  duesStatus?: "unpaid" | "pending" | "paid" | string;
  aiAccessActive?: boolean;
  aiAccessExpiresAt?: string | null;
  chatRestricted?: boolean;
  pendingMatricNumber?: string;
}

export interface PaginatedResponse<T> {
  res: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalData: number;
    limit: number;
  };
}

/** Server-side membership aggregates — use instead of paginated page slices for KPIs. */
export interface UserStats {
  role: string;
  total: number;
  active: number;
  banned: number;
  provisional: number;
  duesPaid: number;
  duesPending: number;
  duesUnpaid: number;
  newLast30Days: number;
  newPrev30Days: number;
  clearancePercent: number;
}

export interface Notification {
  _id: string;
  title: string;
  message: string;
  type:
    | "system"
    | "alert"
    | "broadcast"
    | "dues"
    | "chat"
    | "event"
    | "event_reminder"
    | "academic"
    | "learning"
    | "admin"
    | string;
  priority?: "low" | "normal" | "high" | "critical";
  isRead: boolean;
  link?: string;
  broadcastId?: string;
  audienceLabel?: string;
  createdAt: string;
}

export interface NotificationPrefs {
  sound: boolean;
  push: boolean;
  inApp: boolean;
  academic: boolean;
  events: boolean;
  admin: boolean;
  routine: boolean;
  dues: boolean;
  chat: boolean;
}

export interface WebPushSubscription {
  userId: string;
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export interface ActivityLog {
  _id: string;
  user: User; // Who did it?
  action: string; // "Created Exam", "Registered Student"
  details?: string;
  createdAt: Date;
}

export interface DuesSubmission {
  _id: string;
  user: string;
  amount: number;
  currency: string;
  receiptUrl: string;
  bankName?: string;
  reference?: string;
  academicSession?: string;
  status: "pending" | "verified" | "rejected";
  reviewedBy?: string;
  reviewNote?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
  student?: {
    _id: string;
    name?: string;
    email?: string;
    matricNumber?: string;
    duesStatus?: string;
  } | null;
}

export interface DuesQrScanPerson {
  _id: string;
  name?: string;
  email?: string;
  phone?: string;
  matricNumber?: string;
  academicLevel?: string;
  department?: string;
  duesStatus?: string;
}

export interface DuesQrScan {
  _id: string;
  ip: string;
  userAgent?: string;
  user?: string | null;
  path: string;
  referrer?: string;
  createdAt: string;
  person?: DuesQrScanPerson | null;
}

export interface DuesQrScanReport {
  totals: {
    scans: number;
    uniqueIps: number;
    identified: number;
    anonymous: number;
  };
  scans: DuesQrScan[];
}

export interface HeroExco {
  name: string;
  role: string;
  imageUrl: string;
}

export interface PlatformSettings {
  associationName: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  bankCode: string;
  duesAmount: number;
  duesCurrency: string;
  duesSession: string;
  duesInstructions: string;
  supportEmail: string;
  supportPhone: string;
  heroExcos?: HeroExco[];
  learningCardImageUrl?: string;
  /** About page showcase photo (admin-uploaded). */
  aboutHeroImageUrl?: string;
  /** About campus gallery card (admin-uploaded; stock campus photos if empty). */
  aboutCampusImageUrls?: string[];
}

export interface CommandLockdown {
  registration: boolean;
  chat: boolean;
  ai: boolean;
  voting: boolean;
}

export interface CommandFlags {
  duesAmnesty: boolean;
  maintenanceMode: boolean;
  quietHours: boolean;
}

export interface CommandBanner {
  message: string;
  severity: "info" | "warning" | "danger";
  expiresAt?: string | null;
  active: boolean;
}

export interface CommandNote {
  body: string;
  updatedBy?: string;
  updatedAt?: string;
}

export interface CommandSeriesPoint {
  date: string;
  label: string;
  count: number;
}

export interface CommandPulse {
  generatedAt: string;
  kpis: {
    students: number;
    provisional: number;
    duesPaid: number;
    duesPending: number;
    duesUnpaid: number;
    clearancePercent: number;
    aiActive: number;
    lockedAccounts: number;
    newLast7d: number;
    pendingReceipts: number;
    openElections: number;
    upcomingEvents: number;
    publishedPacks: number;
    failedJobs: number;
    activeSessions: number;
    pushSubs: number;
    pendingLevelChanges: number;
    health: number;
  };
  seats: Array<{
    key: string;
    label: string;
    roles: readonly string[];
    count: number;
    filled: boolean;
  }>;
  series?: {
    window: string;
    signups: CommandSeriesPoint[];
    duesVerified: CommandSeriesPoint[];
    activity: CommandSeriesPoint[];
    signupDelta: number;
    newPrev7d: number;
  };
  mix?: {
    duesPaid: number;
    duesPending: number;
    duesUnpaid: number;
    provisional: number;
    aiActive: number;
    aiInactive: number;
    filledSeats: number;
    totalSeats: number;
  };
  briefing: string;
  lockdown: CommandLockdown;
  banner: CommandBanner;
  flags: CommandFlags;
  notes: CommandNote[];
  recentActivity: Array<{
    id: string;
    action: string;
    details?: string;
    createdAt: string;
    user?: string;
  }>;
  viewerIsSuperadmin: boolean;
}

export interface CommandAttentionItem {
  id: string;
  severity: "danger" | "warning" | "info";
  title: string;
  detail: string;
  href: string;
  count?: number;
}

export interface CommandHealth {
  checkedAt: string;
  mongoOk: boolean;
  mongoPingMs: number | null;
  deps: Record<string, boolean>;
  newsletterSubscribers: number;
}

export interface LockedUserRow {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  lockUntil?: string;
  lockTier?: number;
  loginAttempts?: number;
  academicLevel?: string;
  role?: string;
}

export interface LearningResource {
  _id: string;
  title: string;
  description?: string;
  subject?: string;
  courseCode?: string;
  academicLevel?: string;
  fileUrl?: string;
  fileType?: string;
  uploadedBy: string;
  bookmarks?: string[];
  bookmarked?: boolean;
  visibility: "members" | "public";
  createdAt: string;
  updatedAt: string;
}

export type AiStudyStatus =
  | "uploaded"
  | "queued"
  | "extracting"
  | "analysing"
  | "indexing"
  | "awaiting_review"
  | "published"
  | "ready"
  | "processing"
  | "failed";

export interface StudyTopic {
  id?: string;
  title: string;
  summary: string;
  keyPoints: string[];
  parentId?: string | null;
  order?: number;
  learningObjectives?: string[];
  detailedExplanation?: string;
  sourcePages?: number[];
  sourceExcerpts?: string[];
}

export type TopicLessonStatus = "pending" | "generating" | "ready" | "failed";

export interface AiTopicLesson {
  _id: string;
  material: string;
  topicId: string;
  topicTitle: string;
  status: TopicLessonStatus;
  overview: {
    introduction: string;
    whatItCovers: string;
    whyItMatters: string;
    courseRelevance: string;
  };
  subtopics: Array<{
    id: string;
    title: string;
    explanation: string;
    sourcePages: number[];
    sourceExcerpts: string[];
    order: number;
    grounded: boolean;
  }>;
  explanations: {
    progressiveBody: string;
    terminology: Array<{ term: string; definition: string }>;
  };
  keyInsights: {
    criticalConcepts: string[];
    definitions: string[];
    relationships: string[];
    commonConfusions: string[];
  };
  furtherLearning: {
    relatedTopicIds: string[];
    relatedSubtopics: string[];
    prerequisites: string[];
    librarySuggestions: Array<{
      title: string;
      reason: string;
      resourceId?: string | null;
      type: "library" | "related_topic" | "prerequisite" | "other";
    }>;
  };
  examIntelligence: {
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
  };
  knowledgeCheck: {
    questions: Array<{
      id: string;
      type: "mcq" | "short" | "apply";
      prompt: string;
      options?: string[];
      correctIndex?: number;
      answer: string;
      explanation: string;
      skill: "comprehension" | "application" | "critical";
    }>;
  };
  sourceGaps: string[];
  sourcePages: number[];
  error?: string;
  generatedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AiTopicLessonPayload {
  material: {
    _id: string;
    title: string;
    subject?: string;
    academicLevel?: string;
    status: AiStudyStatus;
    fileUrl?: string;
    topics: Array<{
      id?: string;
      title: string;
      order?: number;
      sourcePages?: number[];
    }>;
  };
  outline: StudyTopic | null;
  lesson: AiTopicLesson;
}

export interface AiDocumentPage {
  _id: string;
  pageNumber: number;
  text?: string;
  headings: string[];
  charCount: number;
}

export interface AiExtractionMeta {
  pageCount: number;
  ocrUsed: boolean;
  confidence: "high" | "medium" | "low" | "unknown";
  warnings: string[];
  charCount: number;
  method:
    | "source_text"
    | "plain_text_file"
    | "pdf_text"
    | "docx_text"
    | "gemini_pdf"
    | "none";
}

export interface AiStudyMaterial {
  _id: string;
  title: string;
  description?: string;
  subject?: string;
  academicLevel?: string;
  fileUrl?: string;
  mimeType?: string;
  sourceText?: string;
  uploadedBy: string;
  status: AiStudyStatus;
  processingStep?: string;
  retryCount?: number;
  lastProcessedAt?: string | null;
  topics: StudyTopic[];
  extraction?: AiExtractionMeta;
  publishedAt?: string | null;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  error?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AiStudyQueueSummary {
  byStatus: Record<string, number>;
  totals: {
    uploaded: number;
    published: number;
    awaiting_review: number;
    processing: number;
    failed: number;
  };
  awaitingReview: AiStudyMaterial[];
  recentJobs: Array<{
    _id: string;
    status: string;
    attempts: number;
    lastError?: string;
    createdAt: string;
    material?: { _id: string; title?: string; status?: string } | string;
  }>;
}

export interface StudyProgress {
  _id?: string;
  user: string;
  material: string;
  completedTopics: string[];
  lastTopic?: string;
  percent: number;
}

export interface ElectionPosition {
  name: string;
  seats: number;
  description?: string;
}

export interface ElectionRequirements {
  requirePaidDues: boolean;
  requireConfirmedMatric: boolean;
  requireActiveMembership?: boolean;
  requireNotBanned?: boolean;
  requirePhone?: boolean;
  requireEmailVerified?: boolean;
  requireManifesto?: boolean;
  requirePhoto?: boolean;
  academicLevels: string[];
  allowedGenders?: string[];
  departments?: string[];
  faculties?: string[];
  membershipStatuses?: string[];
  minCgpa?: number | null;
  maxCgpa?: number | null;
  minManifestoWords?: number | null;
  maxCandidatesPerPosition?: number | null;
  customRules?: string[];
}

export interface ElectionEligibility {
  eligible: boolean;
  canRegister: boolean;
  reasons: string[];
  checks: { key: string; label: string; ok: boolean }[];
  allowedPositions: string[];
}

export interface Election {
  _id: string;
  title: string;
  description?: string;
  startAt?: string;
  endAt?: string;
  status: "draft" | "open" | "closed";
  allowSelfVote: boolean;
  allowRegistration?: boolean;
  registerStartAt?: string;
  registerEndAt?: string;
  requirements?: ElectionRequirements;
  allowedPositions?: string[];
  positions?: ElectionPosition[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  candidates?: Candidate[];
  eligibility?: ElectionEligibility | null;
  myCandidate?: Candidate | null;
}

export interface Candidate {
  _id: string;
  election: string;
  user?: string;
  name: string;
  position: string;
  manifesto?: string;
  photoUrl?: string;
  votes?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ElectionFeed {
  _id: string;
  election: string;
  author: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export interface Ballot {
  _id: string;
  election: string;
  voter: string;
  candidate: string;
  position: string;
  createdAt: string;
}

export interface ElectionResults {
  election: Election;
  results: Candidate[];
  /** True while the election status is open */
  live?: boolean;
  totalVotes?: number;
}

export interface AssociationEvent {
  _id: string;
  title: string;
  description?: string;
  venue?: string;
  startAt: string;
  endAt?: string;
  coverUrl?: string;
  status: "draft" | "scheduled" | "published" | "cancelled";
  /** When status is scheduled, auto-publish at this time */
  publishAt?: string | null;
  /** When the event was cancelled */
  cancelledAt?: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface PhysioPulseItem {
  id: string;
  title: string;
  summary: string;
  body?: string;
  url: string;
  source: string;
  region: "local" | "abroad" | "global";
  publishedAt?: string;
}

export interface PhysioPulseFact {
  id: string;
  title: string;
  body: string;
  source: string;
  sourceUrl: string;
}

export interface PhysioPulse {
  facts: PhysioPulseFact[];
  opportunities: PhysioPulseItem[];
  news: PhysioPulseItem[];
  fetchedAt: string;
}

export interface PhysioPulseRead {
  url: string;
  title?: string;
  body: string;
  source: "live" | "cache" | "fallback" | "fact";
}

export interface ArticleAuthor {
  _id: string;
  name: string;
  image?: string | null;
}

export interface Article {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  body?: string;
  coverUrl?: string;
  tags: string[];
  author: string | ArticleAuthor;
  status: "draft" | "published";
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type ChatThreadStatus =
  | "pending"
  | "accepted"
  | "declined"
  | "expired";

export type ChatMessageKind = "text" | "image" | "pdf" | "audio";

export interface ChatPeer {
  _id: string;
  name: string;
  image?: string | null;
  academicLevel?: string | null;
  matricNumber?: string | null;
  duesStatus?: string;
  role?: string;
}

export interface ClassmateProfile extends ChatPeer {
  threadId?: string | null;
  threadStatus?: ChatThreadStatus | null;
  isRequester?: boolean;
}

export interface ChatThread {
  _id: string;
  participants: string[];
  type: "direct" | "group";
  title?: string;
  createdBy: string;
  requestedBy?: string;
  status: ChatThreadStatus;
  acceptedAt?: string;
  expiresAt?: string;
  lastMessage?: string;
  lastMessageAt?: string;
  createdAt: string;
  updatedAt: string;
  peer?: ChatPeer | null;
  remainingSeconds?: number;
  /** True once the requesting student has sent their first message. */
  timerStarted?: boolean;
  isRequester?: boolean;
}

export interface ChatMessage {
  _id: string;
  thread: string;
  sender: string;
  kind: ChatMessageKind;
  body?: string;
  attachmentUrl?: string;
  attachmentName?: string;
  mimeType?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatBlock {
  _id: string;
  blocker: string;
  blocked: string;
  createdAt: string;
}

export interface ChatReport {
  _id: string;
  reporter: string;
  reportedUser: string;
  thread?: string;
  message?: string;
  reason: string;
  status: "open" | "resolved" | "dismissed";
  resolvedBy?: string;
  resolutionNote?: string;
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SponsorshipEnquiry {
  _id: string;
  name: string;
  email: string;
  organization?: string;
  phone?: string;
  packageInterest?: string;
  message: string;
  status: "new" | "reviewing" | "accepted" | "declined";
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

export type ComplaintCategory =
  | "academics"
  | "welfare"
  | "facilities"
  | "leadership"
  | "harassment"
  | "other";

export type ComplaintStatus =
  | "new"
  | "reviewing"
  | "resolved"
  | "dismissed";

/** Identity is never included — anonymous by design for admin viewers. */
export interface Complaint {
  _id: string;
  category: ComplaintCategory;
  subject?: string;
  message: string;
  status: ComplaintStatus;
  adminNote?: string;
  anonymous?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type QuizDifficulty = "easy" | "medium" | "hard";
export type CompetitionStatus =
  | "draft"
  | "registration"
  | "active"
  | "completed"
  | "archived";
export type CompetitionMode = "qualifier" | "live" | "hybrid";
export type StageType = "qualifier" | "live" | "practice";
export type StageStatus =
  | "draft"
  | "scheduled"
  | "open"
  | "closed"
  | "live"
  | "ended";
export type AttemptStatus =
  | "in_progress"
  | "submitted"
  | "auto_submitted"
  | "disqualified"
  | "expired";
export type LiveSessionStatus =
  | "lobby"
  | "running"
  | "paused"
  | "question_open"
  | "question_closed"
  | "revealing"
  | "ended";

export interface QuizOption {
  key: string;
  text: string;
}

export interface QuizBankQuestion {
  _id: string;
  prompt: string;
  imageUrl?: string;
  options: QuizOption[];
  correctOptionKey: string;
  explanation?: string;
  subject?: string;
  academicLevel?: string;
  difficulty: QuizDifficulty;
  marks: number;
  negativeMarks: number;
  tags: string[];
  archived?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface QuizStageProctoring {
  enabled: boolean;
  requireWebcam: boolean;
  maxViolations: number;
  disqualifyOnLeave: boolean;
  blockCopyPaste: boolean;
  requireFullscreen: boolean;
}

export interface QuizStage {
  _id: string;
  name: string;
  type: StageType;
  order: number;
  status: StageStatus;
  instructions?: string;
  windowStart?: string | null;
  windowEnd?: string | null;
  durationMinutes: number;
  maxAttempts: number;
  questionIds?: string[];
  questionCount?: number;
  randomizeQuestions: boolean;
  randomizeOptions: boolean;
  showResults: "immediate" | "pending" | "after_close";
  qualification: {
    minScore?: number;
    minPercent?: number;
    topN?: number;
  };
  negativeMarking: boolean;
  proctoring: QuizStageProctoring;
  answeringDurationSec: number;
}

export interface QuizEligibilityResult {
  eligible: boolean;
  canRegister: boolean;
  reasons: string[];
  checks: Array<{ key: string; label: string; ok: boolean }>;
}

export interface QuizParticipant {
  _id: string;
  competition: string;
  user: string;
  status:
    | "registered"
    | "qualified"
    | "disqualified"
    | "competitor"
    | "spectator";
  displayName: string;
  academicLevel?: string;
  department?: string;
  stageResults: Array<{
    stageId: string;
    bestAttemptId?: string | null;
    score: number;
    percent: number;
    qualified: boolean;
    attempts: number;
  }>;
  liveScore: number;
  liveCorrect: number;
  liveWrong: number;
  joinedLiveAt?: string | null;
  registeredAt: string;
  appeal?: {
    message?: string;
    status?: "none" | "pending" | "accepted" | "rejected";
    submittedAt?: string | null;
    reviewedAt?: string | null;
    adminNote?: string;
  };
}

export interface QuizCompetition {
  _id: string;
  title: string;
  description?: string;
  bannerUrl?: string;
  status: CompetitionStatus;
  mode: CompetitionMode;
  instructions?: string;
  rules?: string;
  eligibility: {
    levels: string[];
    departments: string[];
    requireDues: boolean;
  };
  stages: QuizStage[];
  registrationOpen: boolean;
  registrationStartAt?: string | null;
  registrationEndAt?: string | null;
  createdBy: string;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  eligibilityCheck?: QuizEligibilityResult;
  participation?: QuizParticipant | null;
}

export interface QuizPublicQuestion {
  _id: string;
  prompt: string;
  imageUrl?: string;
  marks: number;
  subject?: string;
  difficulty?: string;
  options: QuizOption[];
  correctOptionKey?: string;
  explanation?: string;
}

export interface QuizAttemptPayload {
  _id: string;
  competition: string;
  stageId: string;
  status: AttemptStatus;
  attemptNumber: number;
  isPractice: boolean;
  startedAt: string;
  endsAt: string;
  submittedAt?: string | null;
  serverNow: string;
  remainingMs: number;
  responses: Array<{
    questionId: string;
    selectedKey?: string | null;
    answeredAt?: string | null;
    isCorrect?: boolean | null;
    marksAwarded?: number | null;
  }>;
  questions: QuizPublicQuestion[];
  score?: number;
  totalPossible?: number;
  percent?: number;
  resultPending?: boolean;
  violations: Array<{ type: string; at: string; detail?: string }>;
  disqualifiedReason?: string;
  proctoring?: QuizStageProctoring;
}

export interface QuizLiveSession {
  _id: string;
  competition: string;
  stageId: string;
  status: LiveSessionStatus;
  currentIndex: number;
  questionCount: number;
  answeringOpen: boolean;
  answeringDurationSec: number;
  answeringEndsAt?: string | null;
  displayCode: string;
  startedAt?: string | null;
  endedAt?: string | null;
  serverNow: string;
  remainingMs: number;
  currentQuestionId?: string | null;
  revealed?: boolean;
  answerCount?: number;
}

export interface QuizLeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  academicLevel?: string;
  department?: string | null;
  email?: string | null;
  image?: string | null;
  score: number;
  percent?: number;
  correct?: number;
  wrong?: number;
  status?: string;
  submittedAt?: string;
}

export interface QuizOverviewParticipant {
  _id: string;
  userId: string;
  displayName: string;
  image?: string | null;
  email?: string | null;
  academicLevel?: string | null;
  department?: string | null;
  status: QuizParticipant["status"];
  liveScore: number;
  registeredAt: string;
  competitionId: string;
  competitionTitle: string;
}

export interface QuizOverviewStats {
  competitions: number;
  active: number;
  questions: number;
  participants: number;
  attemptsInProgress: number;
  liveSessions: number;
  recent: QuizCompetition[];
  recentParticipants?: QuizOverviewParticipant[];
}

/** @deprecated legacy simple quiz shape */
export interface QuizQuestion {
  prompt: string;
  options: string[];
  correctIndex?: number;
  points: number;
}

/** @deprecated */
export interface Quiz {
  _id: string;
  title: string;
  description?: string;
  subject?: string;
  academicLevel?: string;
  questions: QuizQuestion[];
  published: boolean;
  timeLimitMinutes?: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

/** @deprecated */
export interface QuizAttempt {
  _id: string;
  quiz: string;
  user: string;
  answers: number[];
  score: number;
  total: number;
  submittedAt: string;
}

export interface AuthSessionInfo {
  id: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  expiresAt?: string | null;
  current: boolean;
}
