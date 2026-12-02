import { withAuth } from "@/lib/auth-token";
import type {
  PaginatedResponse,
  Role,
  User,
  UserStats,
  ActivityLog,
  DuesSubmission,
  DuesQrScanReport,
  PlatformSettings,
  CommandPulse,
  CommandAttentionItem,
  CommandHealth,
  CommandLockdown,
  CommandFlags,
  CommandBanner,
  CommandNote,
  LockedUserRow,
  LearningResource,
  AiStudyMaterial,
  AiStudyQueueSummary,
  AiTopicLesson,
  AiTopicLessonPayload,
  StudyProgress,
  Election,
  Candidate,
  ElectionFeed,
  Ballot,
  ElectionResults,
  AssociationEvent,
  Article,
  PhysioPulse,
  PhysioPulseRead,
  ChatThread,
  ChatMessage,
  ChatMessageKind,
  ClassmateProfile,
  ChatBlock,
  ChatReport,
  SponsorshipEnquiry,
  Complaint,
  ComplaintCategory,
  ComplaintStatus,
  Quiz,
  QuizAttempt,
  QuizBankQuestion,
  QuizCompetition,
  QuizAttemptPayload,
  QuizLiveSession,
  QuizLeaderboardEntry,
  QuizOverviewStats,
  QuizParticipant,
  QuizPublicQuestion,
  AuthSessionInfo,
} from "@/types";

export const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

export const getUsers = async (params: {
  role: Role | "staff";
  page?: number;
  limit?: number;
  academicLevel?: string;
}): Promise<PaginatedResponse<User>> => {
  const query = new URLSearchParams({
    role: params.role,
    page: (params.page || 1).toString(),
    limit: (params.limit || 10).toString(),
  });
  if (params.academicLevel && params.academicLevel !== "all") {
    query.set("academicLevel", params.academicLevel);
  }

  const res = await fetch(`${API_URL}/users?${query}`, withAuth());

  if (!res.ok) throw new Error("Failed");

  return res.json();
};

export const getUserStats = async (role: Role | "staff" = "student") => {
  const query = new URLSearchParams({ role }).toString();
  const res = await fetch(`${API_URL}/users/stats?${query}`, withAuth());
  if (!res.ok) throw new Error("Failed to load user stats");
  return res.json() as Promise<UserStats>;
};

interface UpdateUserParams {
  userId: string;
  userData: Partial<User> & Record<string, any>; // Allow custom fields
}

// /update/:id
export const updateUser = async ({ userId, userData }: UpdateUserParams) => {
  const res = await fetch(
    `${API_URL}/users/update/${userId}`,
    withAuth({
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    }),
  );

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "Failed to update user");
  }

  return res.json();
};

export const createActityLog = async (data: {
  userId: string;
  action: string;
  details?: string;
}) => {
  const res = await fetch(
    `${API_URL}/activity-logs/create`,
    withAuth({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
  );
  if (!res.ok) throw new Error("Failed to create activity log");
  return res.json();
};

export const deleteFile = async ({ file }: { file: string }) => {
  const res = await fetch(
    `${API_URL}/uploadthing/delete`,
    withAuth({
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ fileUrl: file }),
    }),
  );

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "Failed to delete file");
  }

  return res.json();
};

export const getActivityLogs = async (params: {
  page?: number;
  limit?: number;
}): Promise<PaginatedResponse<ActivityLog>> => {
  const query = new URLSearchParams({
    page: (params.page || 1).toString(),
    limit: (params.limit || 10).toString(),
  }).toString();

  const res = await fetch(`${API_URL}/activity-logs?${query}`, withAuth());

  if (!res.ok) throw new Error("Failed to fetch activity logs");

  return res.json();
};

export const getUserById = async (userId: string) => {
  const res = await fetch(`${API_URL}/users/profile/${userId}`, withAuth());
  if (!res.ok) throw new Error("Failed to fetch user");
  return res.json();
};

export const reviewMatric = (userId: string, decision: "approve" | "reject") =>
  request<{ message: string }>(`/users/${userId}/matric/review`, {
    method: "POST",
    body: JSON.stringify({ decision }),
  });

export const setAiAccess = (
  userId: string,
  data: { active: boolean; expiresAt?: string },
) =>
  request<{ message: string }>(`/users/${userId}/ai-access`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export type LevelChangeRequest = {
  _id: string;
  user: string;
  fromLevel: string;
  toLevel: string;
  note?: string;
  status: "pending" | "approved" | "rejected";
  reviewNote?: string;
  reviewedAt?: string | null;
  createdAt: string;
  student?: {
    _id: string;
    name?: string;
    email?: string;
    matricNumber?: string;
    academicLevel?: string;
    department?: string;
  } | null;
};

export const getMyLevelChange = () =>
  request<{
    pending: LevelChangeRequest | null;
    recent: LevelChangeRequest[];
  }>("/users/me/level-change");

export const requestLevelChange = (data: { toLevel: string; note?: string }) =>
  request<LevelChangeRequest>("/users/me/level-change", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const listLevelChanges = (status: string = "pending") =>
  request<LevelChangeRequest[]>(
    `/users/level-changes?status=${encodeURIComponent(status)}`,
  );

export const reviewLevelChange = (
  id: string,
  data: { decision: "approve" | "reject"; note?: string },
) =>
  request<LevelChangeRequest>(`/users/level-changes/${id}/review`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const fetchNotifications = async () => {
  const res = await fetch(
    `${API_URL}/notifications?limit=50`,
    withAuth(),
  );
  if (!res.ok) throw new Error("Failed to fetch notifications");
  return res.json(); // Expected response: { notifications:[], unreadCount: 0 }
};

export const markAsRead = async (id: string) => {
  const res = await fetch(
    `${API_URL}/notifications/${id}/read`,
    withAuth({ method: "POST" }),
  );
  if (!res.ok) throw new Error("Failed to mark as read");
  return res.json();
};

export const markAllNotificationsRead = () =>
  request<{ updated: number }>("/notifications/read-all", { method: "POST" });

export const deleteNotification = (id: string) =>
  request<{ ok: boolean }>(`/notifications/${id}`, { method: "DELETE" });

export const getNotificationPrefs = () =>
  request<{ prefs: import("@/types").NotificationPrefs; pushConfigured: boolean }>(
    "/notifications/preferences",
  );

export const updateNotificationPrefs = (
  prefs: Partial<import("@/types").NotificationPrefs>,
) =>
  request<{ prefs: import("@/types").NotificationPrefs}>(
    "/notifications/preferences",
    { method: "PUT", body: JSON.stringify(prefs) },
  );

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(
    `${API_URL}${path}`,
    withAuth({
      ...init,
      headers,
    }),
  );
  if (!res.ok) {
    let message = "Request failed";
    try {
      const body = await res.json();
      message = body.message || message;
    } catch {
      message = res.statusText || message;
    }
    throw new Error(message);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const getPhysioPulse = () =>
  request<PhysioPulse>("/public/physio-pulse");

export const subscribeNewsletter = (email: string, source = "footer") =>
  request<{ message: string }>("/public/newsletter", {
    method: "POST",
    body: JSON.stringify({ email, source }),
  });

export const listNewsletterSubscribers = () =>
  request<
    { _id: string; email: string; source?: string; createdAt: string }[]
  >("/public/newsletter");

export const readPhysioPulseItem = (params: {
  url: string;
  title?: string;
}) => {
  const query = new URLSearchParams({ url: params.url });
  if (params.title) query.set("title", params.title);
  return request<PhysioPulseRead>(`/public/physio-pulse/read?${query}`);
};

export const getSettings = () => request<PlatformSettings>("/settings");

export const updateSettings = (data: Partial<PlatformSettings>) =>
  request<PlatformSettings>("/settings", {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const getMyDues = () => request<DuesSubmission[]>("/dues/mine");

export const submitDuesReceipt = (data: {
  receiptUrl: string;
  amount?: number;
  reference?: string;
  bankName?: string;
  academicSession?: string;
  currency?: string;
}) =>
  request<DuesSubmission>("/dues", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const getDuesQueue = (status = "pending") =>
  request<DuesSubmission[]>(`/dues?status=${encodeURIComponent(status)}`);

export const verifyDues = (id: string, note?: string) =>
  request<DuesSubmission>(`/dues/${id}/verify`, {
    method: "POST",
    body: JSON.stringify({ note }),
  });

export const rejectDues = (id: string, note: string) =>
  request<DuesSubmission>(`/dues/${id}/reject`, {
    method: "POST",
    body: JSON.stringify({ note }),
  });

export const logDuesQrScan = (data?: { path?: string; referrer?: string }) =>
  request<{ _id: string; ip: string; createdAt: string }>("/dues/qr-scan", {
    method: "POST",
    body: JSON.stringify(data ?? {}),
  });

export const getDuesQrScans = (limit = 50) =>
  request<DuesQrScanReport>(`/dues/qr-scans?limit=${limit}`);

export const listResources = (params?: {
  level?: string;
  subject?: string;
  q?: string;
  bookmarked?: boolean;
}) => {
  const query = new URLSearchParams();
  if (params?.level) query.set("level", params.level);
  if (params?.subject) query.set("subject", params.subject);
  if (params?.q) query.set("q", params.q);
  if (params?.bookmarked) query.set("bookmarked", "true");
  const suffix = query.toString() ? `?${query}` : "";
  return request<LearningResource[]>(`/resources${suffix}`);
};

export const getResource = (id: string) =>
  request<LearningResource>(`/resources/${id}`);

export const createResource = (data: Partial<LearningResource>) =>
  request<LearningResource>("/resources", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateResource = (id: string, data: Partial<LearningResource>) =>
  request<LearningResource>(`/resources/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteResource = (id: string) =>
  request<{ message: string }>(`/resources/${id}`, { method: "DELETE" });

export const toggleResourceBookmark = (id: string) =>
  request<{ bookmarked: boolean; resource: LearningResource }>(
    `/resources/${id}/bookmark`,
    { method: "POST" },
  );

export const listAiStudy = (params?: {
  level?: string;
  subject?: string;
  status?: string;
}) => {
  const query = new URLSearchParams();
  if (params?.level) query.set("level", params.level);
  if (params?.subject) query.set("subject", params.subject);
  if (params?.status) query.set("status", params.status);
  const suffix = query.toString() ? `?${query}` : "";
  return request<AiStudyMaterial[]>(`/ai-study${suffix}`);
};

export const getAiStudy = (id: string) =>
  request<AiStudyMaterial>(`/ai-study/${id}`);

export const listAiTopicLessons = (id: string) =>
  request<AiTopicLesson[]>(`/ai-study/${id}/lessons`);

export const getAiTopicLesson = (id: string, topicId: string) =>
  request<AiTopicLessonPayload>(`/ai-study/${id}/topics/${topicId}`);

export const createAiStudy = (data: {
  title: string;
  description?: string;
  subject?: string;
  academicLevel?: string;
  fileUrl?: string;
  mimeType?: string;
  sourceText?: string;
}) =>
  request<AiStudyMaterial>("/ai-study", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateAiStudy = (
  id: string,
  data: Partial<
    Pick<
      AiStudyMaterial,
      "title" | "description" | "subject" | "academicLevel" | "topics"
    >
  >,
) =>
  request<AiStudyMaterial>(`/ai-study/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const publishAiStudy = (id: string) =>
  request<AiStudyMaterial>(`/ai-study/${id}/publish`, { method: "POST" });

export const unpublishAiStudy = (id: string) =>
  request<AiStudyMaterial>(`/ai-study/${id}/unpublish`, { method: "POST" });

export const reprocessAiStudy = (id: string) =>
  request<AiStudyMaterial>(`/ai-study/${id}/reprocess`, { method: "POST" });

export const deleteAiStudy = (id: string) =>
  request<{ message: string; _id: string }>(`/ai-study/${id}`, {
    method: "DELETE",
  });

export const getAiStudyQueue = () =>
  request<AiStudyQueueSummary>("/ai-study/admin/queue");

export const getAiStudyPages = (id: string) =>
  request<
    Array<{
      _id: string;
      pageNumber: number;
      text?: string;
      headings: string[];
      charCount: number;
    }>
  >(`/ai-study/${id}/pages`);

export const getStudyProgress = (id: string) =>
  request<StudyProgress>(`/ai-study/${id}/progress`);

export const saveStudyProgress = (
  id: string,
  data: { completedTopics: string[]; lastTopic?: string },
) =>
  request<StudyProgress>(`/ai-study/${id}/progress`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const listElections = () => request<Election[]>("/elections");

export const getElection = (id: string) =>
  request<Election & { candidates: Candidate[] }>(`/elections/${id}`);

export const createElection = (
  data: Partial<Election> & {
    requirements?: Election["requirements"];
    allowedPositions?: string[];
    positions?: Election["positions"];
  },
) =>
  request<Election>("/elections", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateElection = (
  id: string,
  data: Partial<Election> & {
    requirements?: Election["requirements"];
    allowedPositions?: string[];
    positions?: Election["positions"];
  },
) =>
  request<Election>(`/elections/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteElection = (id: string) =>
  request<{ message: string }>(`/elections/${id}`, { method: "DELETE" });

export const registerForElection = (
  electionId: string,
  data: { position: string; manifesto?: string; photoUrl?: string },
) =>
  request<Candidate>(`/elections/${electionId}/register`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const addCandidate = (
  electionId: string,
  data: {
    name: string;
    position: string;
    manifesto?: string;
    photoUrl?: string;
    userId?: string;
  },
) =>
  request<Candidate>(`/elections/${electionId}/candidates`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateCandidate = (
  electionId: string,
  candidateId: string,
  data: Partial<Candidate> & { userId?: string },
) =>
  request<Candidate>(`/elections/${electionId}/candidates/${candidateId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteCandidate = (electionId: string, candidateId: string) =>
  request<{ message: string }>(
    `/elections/${electionId}/candidates/${candidateId}`,
    { method: "DELETE" },
  );

export const listElectionFeed = (id: string) =>
  request<ElectionFeed[]>(`/elections/${id}/feed`);

export const postElectionFeed = (id: string, body: string) =>
  request<ElectionFeed>(`/elections/${id}/feed`, {
    method: "POST",
    body: JSON.stringify({ body }),
  });

export const deleteElectionFeed = (id: string, postId: string) =>
  request<{ message: string }>(`/elections/${id}/feed/${postId}`, {
    method: "DELETE",
  });

export const castVote = (electionId: string, candidateId: string) =>
  request<Ballot>(`/elections/${electionId}/vote`, {
    method: "POST",
    body: JSON.stringify({ candidateId }),
  });

export const getElectionResults = (id: string) =>
  request<ElectionResults>(`/elections/${id}/results`);

export const listEvents = (upcoming = false) =>
  request<AssociationEvent[]>(`/events${upcoming ? "?upcoming=true" : ""}`);

export const getEvent = (id: string) =>
  request<AssociationEvent>(`/events/${id}`);

export const createEvent = (data: Partial<AssociationEvent>) =>
  request<AssociationEvent>("/events", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateEvent = (id: string, data: Partial<AssociationEvent>) =>
  request<AssociationEvent>(`/events/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteEvent = (id: string) =>
  request<{ message: string }>(`/events/${id}`, { method: "DELETE" });

export const listArticles = (tag?: string) =>
  request<Article[]>(`/articles${tag ? `?tag=${encodeURIComponent(tag)}` : ""}`);

export const getArticleBySlug = (slug: string) =>
  request<Article>(`/articles/slug/${encodeURIComponent(slug)}`);

export const listManagedArticles = () => request<Article[]>("/articles/manage");

export const createArticle = (data: {
  title: string;
  excerpt?: string;
  body: string;
  coverUrl?: string;
  tags?: string[];
}) =>
  request<Article>("/articles", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateArticle = (id: string, data: Partial<Article>) =>
  request<Article>(`/articles/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const publishArticle = (id: string) =>
  request<Article>(`/articles/${id}/publish`, { method: "POST" });

export const deleteArticle = (id: string) =>
  request<{ message: string }>(`/articles/${id}`, { method: "DELETE" });

export const listClassmates = () =>
  request<ClassmateProfile[]>("/chat/classmates");

export const listChatThreads = () => request<ChatThread[]>("/chat/threads");

export const getChatThread = (threadId: string) =>
  request<ChatThread>(`/chat/threads/${threadId}`);

export const requestChat = (userId: string) =>
  request<ChatThread>("/chat/requests", {
    method: "POST",
    body: JSON.stringify({ userId }),
  });

export const createChatThread = (data: {
  participantIds: string[];
  type?: "direct" | "group";
  title?: string;
  userId?: string;
}) =>
  request<ChatThread>("/chat/threads", {
    method: "POST",
    body: JSON.stringify(
      data.type === "group"
        ? data
        : { userId: data.userId || data.participantIds[0] },
    ),
  });

export const acceptChatRequest = (threadId: string) =>
  request<ChatThread>(`/chat/threads/${threadId}/accept`, { method: "POST" });

export const declineChatRequest = (threadId: string) =>
  request<ChatThread>(`/chat/threads/${threadId}/decline`, { method: "POST" });

export const listChatMessages = (threadId: string) =>
  request<ChatMessage[]>(`/chat/threads/${threadId}/messages`);

export const sendChatMessage = (
  threadId: string,
  data: {
    body?: string;
    kind?: ChatMessageKind;
    attachmentUrl?: string;
    attachmentName?: string;
    mimeType?: string;
  },
) =>
  request<ChatMessage>(`/chat/threads/${threadId}/messages`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const listChatBlocks = () => request<ChatBlock[]>("/chat/blocks");

export const blockChatUser = (userId: string) =>
  request<ChatBlock>("/chat/blocks", {
    method: "POST",
    body: JSON.stringify({ userId }),
  });

export const unblockChatUser = (userId: string) =>
  request<{ message: string }>(`/chat/blocks/${userId}`, { method: "DELETE" });

export const reportChat = (data: {
  reportedUserId: string;
  reason: string;
  threadId?: string;
  messageId?: string;
}) =>
  request<ChatReport>("/chat/reports", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const listChatReports = (status = "open") =>
  request<ChatReport[]>(`/chat/reports?status=${encodeURIComponent(status)}`);

export const resolveChatReport = (
  id: string,
  data: { status?: "resolved" | "dismissed"; note?: string; restrict?: boolean },
) =>
  request<ChatReport>(`/chat/reports/${id}/resolve`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const createSponsorship = (data: {
  name: string;
  email: string;
  organization?: string;
  phone?: string;
  packageInterest?: string;
  message: string;
}) =>
  request<SponsorshipEnquiry>("/sponsorship", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const listSponsorships = (status = "all") =>
  request<SponsorshipEnquiry[]>(
    `/sponsorship?status=${encodeURIComponent(status)}`,
  );

export const updateSponsorship = (
  id: string,
  data: { status?: SponsorshipEnquiry["status"]; adminNote?: string },
) =>
  request<SponsorshipEnquiry>(`/sponsorship/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

/* ── Anonymous department complaints ─────────────────────────────── */
export const createComplaint = (data: {
  category: ComplaintCategory;
  subject?: string;
  message: string;
}) =>
  request<Complaint>("/complaints", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const listMyComplaints = () => request<Complaint[]>("/complaints/mine");

export const listComplaints = (params?: {
  status?: string;
  category?: string;
}) => {
  const query = new URLSearchParams();
  if (params?.status) query.set("status", params.status);
  if (params?.category) query.set("category", params.category);
  const suffix = query.toString() ? `?${query}` : "";
  return request<Complaint[]>(`/complaints${suffix}`);
};

export const updateComplaint = (
  id: string,
  data: { status?: ComplaintStatus; adminNote?: string },
) =>
  request<Complaint>(`/complaints/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

/* ── Quiz & Competition system ──────────────────────────────────── */
export const quizOverview = () =>
  request<QuizOverviewStats>("/quizzes/competitions/overview");

export const listCompetitions = (params?: { status?: string; mode?: string }) => {
  const query = new URLSearchParams();
  if (params?.status) query.set("status", params.status);
  if (params?.mode) query.set("mode", params.mode);
  const suffix = query.toString() ? `?${query}` : "";
  return request<QuizCompetition[]>(`/quizzes/competitions${suffix}`);
};

export const getCompetition = (id: string) =>
  request<QuizCompetition>(`/quizzes/competitions/${id}`);

export const createCompetition = (data: Partial<QuizCompetition> & { title: string }) =>
  request<QuizCompetition>("/quizzes/competitions", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateCompetition = (id: string, data: Partial<QuizCompetition>) =>
  request<QuizCompetition>(`/quizzes/competitions/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteCompetition = (id: string) =>
  request<{ message: string }>(`/quizzes/competitions/${id}`, {
    method: "DELETE",
  });

export const registerForCompetition = (id: string) =>
  request<QuizParticipant>(`/quizzes/competitions/${id}/register`, {
    method: "POST",
  });

export const appealQuizDisqualification = (
  id: string,
  data: { message: string },
) =>
  request<QuizParticipant>(`/quizzes/competitions/${id}/appeal`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const reviewQuizAppeal = (
  competitionId: string,
  participantId: string,
  data: { decision: "accepted" | "rejected"; adminNote?: string },
) =>
  request<QuizParticipant>(
    `/quizzes/competitions/${competitionId}/participants/${participantId}/appeal-review`,
    {
      method: "POST",
      body: JSON.stringify(data),
    },
  );

export const listCompetitionParticipants = (id: string) =>
  request<QuizParticipant[]>(`/quizzes/competitions/${id}/participants`);

export const competitionLeaderboard = (id: string, stageId?: string) => {
  const query = stageId ? `?stageId=${encodeURIComponent(stageId)}` : "";
  return request<{ mode: string; entries: QuizLeaderboardEntry[] }>(
    `/quizzes/competitions/${id}/leaderboard${query}`,
  );
};

export const myCompetitionHistory = () =>
  request<{
    participations: Array<QuizParticipant & { competition: QuizCompetition | null }>;
    attempts: QuizAttemptPayload[];
  }>("/quizzes/competitions/history/me");

export const exportCompetitionResults = (id: string) =>
  request<{
    competition: Pick<QuizCompetition, "_id" | "title" | "status" | "mode">;
    participants: QuizParticipant[];
    attempts: QuizAttemptPayload[];
    exportedAt: string;
  }>(`/quizzes/competitions/${id}/export`);

export const listQuizQuestions = (params?: {
  subject?: string;
  academicLevel?: string;
  difficulty?: string;
  q?: string;
}) => {
  const query = new URLSearchParams();
  if (params?.subject) query.set("subject", params.subject);
  if (params?.academicLevel) query.set("academicLevel", params.academicLevel);
  if (params?.difficulty) query.set("difficulty", params.difficulty);
  if (params?.q) query.set("q", params.q);
  const suffix = query.toString() ? `?${query}` : "";
  return request<QuizBankQuestion[]>(`/quizzes/questions${suffix}`);
};

type QuizQuestionWrite = {
  prompt: string;
  options: string[] | QuizBankQuestion["options"];
  correctOptionKey?: string;
  correctIndex?: number;
  explanation?: string;
  subject?: string;
  academicLevel?: string;
  difficulty?: QuizBankQuestion["difficulty"];
  marks?: number;
  negativeMarks?: number;
  imageUrl?: string;
  tags?: string[];
  archived?: boolean;
};

export const createQuizQuestion = (data: QuizQuestionWrite) =>
  request<QuizBankQuestion>("/quizzes/questions", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateQuizQuestion = (id: string, data: Partial<QuizQuestionWrite>) =>
  request<QuizBankQuestion>(`/quizzes/questions/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteQuizQuestion = (id: string) =>
  request<{ message: string }>(`/quizzes/questions/${id}`, { method: "DELETE" });

export const importQuizQuestions = (data: {
  questions: QuizQuestionWrite[];
  subject?: string;
  academicLevel?: string;
}) =>
  request<{ created: number; questions: QuizBankQuestion[]; errors: Array<{ index: number; message: string }> }>(
    "/quizzes/questions/import",
    { method: "POST", body: JSON.stringify(data) },
  );

export const startQuizAttempt = (
  competitionId: string,
  data: { stageId: string; practice?: boolean },
) =>
  request<QuizAttemptPayload>(`/quizzes/competitions/${competitionId}/attempts/start`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const getQuizAttempt = (attemptId: string) =>
  request<QuizAttemptPayload>(`/quizzes/attempts/${attemptId}`);

export const saveQuizAnswer = (
  attemptId: string,
  data: { questionId: string; selectedKey: string | null },
) =>
  request<{
    ok: boolean;
    remainingMs: number;
    endsAt: string;
    serverNow: string;
  }>(`/quizzes/attempts/${attemptId}/answer`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const submitQuizAttempt = (attemptId: string) =>
  request<QuizAttemptPayload>(`/quizzes/attempts/${attemptId}/submit`, {
    method: "POST",
  });

export const reportQuizViolation = (
  attemptId: string,
  data: { type: string; detail?: string },
) =>
  request<{
    status: string;
    disqualified: boolean;
    reason?: string;
    remainingMs: number;
    violations: number;
    warning?: string;
  }>(`/quizzes/attempts/${attemptId}/violation`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const syncQuizTimer = (attemptId: string) =>
  request<{
    status: string;
    endsAt: string;
    serverNow: string;
    remainingMs: number;
    disqualifiedReason?: string;
  }>(`/quizzes/attempts/${attemptId}/timer`);

export const createLiveSession = (competitionId: string, stageId: string) =>
  request<QuizLiveSession>(`/quizzes/competitions/${competitionId}/live/session`, {
    method: "POST",
    body: JSON.stringify({ stageId }),
  });

export const getLiveSession = (competitionId: string, stageId?: string) => {
  const query = stageId ? `?stageId=${encodeURIComponent(stageId)}` : "";
  return request<QuizLiveSession>(
    `/quizzes/competitions/${competitionId}/live/session${query}`,
  );
};

export const joinLiveLobby = (competitionId: string) =>
  request<{ participant: QuizParticipant; session: QuizLiveSession | null }>(
    `/quizzes/competitions/${competitionId}/live/join`,
    { method: "POST" },
  );

export const getQuizDisplay = (code: string) =>
  request<{
    session: QuizLiveSession;
    competition: Pick<QuizCompetition, "_id" | "title" | "description"> | null;
    question: QuizPublicQuestion | null;
    correctOptionKey?: string;
    leaderboard: QuizLeaderboardEntry[];
  }>(`/quizzes/live/display/${code}`);

export const liveSessionAction = (
  sessionId: string,
  action:
    | "start"
    | "publish"
    | "open-answering"
    | "close-answering"
    | "reveal"
    | "pause"
    | "end",
  body?: Record<string, unknown>,
) =>
  request<Record<string, unknown>>(`/quizzes/live/sessions/${sessionId}/${action}`, {
    method: "POST",
    body: JSON.stringify(body ?? {}),
  });

export const submitLiveAnswer = (sessionId: string, selectedKey: string) =>
  request<{ ok: boolean; accepted: boolean; remainingMs: number }>(
    `/quizzes/live/sessions/${sessionId}/answer`,
    { method: "POST", body: JSON.stringify({ selectedKey }) },
  );

export const getLiveCurrentQuestion = (sessionId: string) =>
  request<{
    session: QuizLiveSession;
    question: QuizPublicQuestion | null;
    myAnswer: {
      selectedKey?: string | null;
      submittedAt?: string;
      isCorrect?: boolean | null;
      marksAwarded?: number | null;
    } | null;
  }>(`/quizzes/live/sessions/${sessionId}/current`);

/** @deprecated legacy simple quizzes */
export const listQuizzes = () => request<Quiz[]>("/quizzes/legacy");
export const getQuiz = (id: string) => request<Quiz>(`/quizzes/legacy/${id}`);
export const createQuiz = (data: Partial<Quiz>) =>
  request<Quiz>("/quizzes/legacy", { method: "POST", body: JSON.stringify(data) });
export const updateQuiz = (id: string, data: Partial<Quiz>) =>
  request<Quiz>(`/quizzes/legacy/${id}`, { method: "PUT", body: JSON.stringify(data) });
export const deleteQuiz = (id: string) =>
  request<{ message: string }>(`/quizzes/legacy/${id}`, { method: "DELETE" });
export const attemptQuiz = (id: string, answers: number[]) =>
  request<{ attemptId: string; score: number; total: number; percent: number }>(
    `/quizzes/legacy/${id}/attempt`,
    { method: "POST", body: JSON.stringify({ answers }) },
  );
export const myQuizAttempts = (id: string) =>
  request<QuizAttempt[]>(`/quizzes/legacy/${id}/attempts`);

export const listAuthSessions = () => request<AuthSessionInfo[]>("/sessions");

export const revokeAuthSession = (id: string) =>
  request<{ message: string }>(`/sessions/${id}`, { method: "DELETE" });

export const enforceSingleDevice = () =>
  request<{ revoked: number; message: string }>(
    "/sessions/enforce-single-device",
    { method: "POST" },
  );

export const broadcastNotification = (data: {
  title: string;
  message: string;
  link?: string;
  roles?: string[];
  academicLevel?: string;
}) =>
  request<{ sent: number }>("/notifications/broadcast", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const getCommandPulse = () =>
  request<CommandPulse>("/superadmin/pulse");

export const getCommandAttention = () =>
  request<{ items: CommandAttentionItem[] }>("/superadmin/attention");

export const getCommandHealth = () =>
  request<CommandHealth>("/superadmin/health");

export const updateCommandLockdown = (lockdown: CommandLockdown, confirm: string) =>
  request<{ lockdown: CommandLockdown }>("/superadmin/lockdown", {
    method: "POST",
    body: JSON.stringify({ lockdown, confirm }),
  });

export const updateCommandFlags = (flags: CommandFlags) =>
  request<{ flags: CommandFlags }>("/superadmin/flags", {
    method: "PUT",
    body: JSON.stringify({ flags }),
  });

export const updateCommandBanner = (banner: Partial<CommandBanner>) =>
  request<{ banner: CommandBanner }>("/superadmin/banner", {
    method: "PUT",
    body: JSON.stringify(banner),
  });

export const postCommandNote = (body: string) =>
  request<{ notes: CommandNote[] }>("/superadmin/notes", {
    method: "POST",
    body: JSON.stringify({ body }),
  });

export const listLockedUsers = () =>
  request<LockedUserRow[]>("/superadmin/locked-users");

export const unlockCommandUser = (id: string, reason?: string) =>
  request<{ message: string }>(`/superadmin/users/${id}/unlock`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  });

export const setCommandAiAccess = (
  id: string,
  active: boolean,
  reason?: string,
) =>
  request<{ message: string }>(`/superadmin/users/${id}/ai-access`, {
    method: "POST",
    body: JSON.stringify({ active, reason }),
  });

export const revokeUserSessions = (id: string) =>
  request<{ message: string }>(`/superadmin/users/${id}/revoke-sessions`, {
    method: "POST",
    body: JSON.stringify({}),
  });

export const getPublicCommandBanner = () =>
  request<{
    active: boolean;
    message: string;
    severity: "info" | "warning" | "danger";
    expiresAt?: string | null;
  }>("/superadmin/banner");
