# Data model

Persistence is **MongoDB**. Most domain entities are Mongoose models under `backend/src/models/`. Users and sessions live in Better Auth collections (`user`, `session`, `account`, `verification`).

## User (Better Auth `user`)

Important application fields (beyond core auth):

| Field | Notes |
|-------|-------|
| `role` | See [Roles & auth](./roles-and-auth.md) |
| `status` | `active` \| `graduated` \| `on_leave` \| `suspended` \| `withdrawn` \| `resigned` |
| `academicLevel` | Year / level string |
| `department` | Physiotherapy at signup |
| `matricNumber`, `matricStatus`, `isProvisional` | Matric workflow |
| `duesStatus` | `unpaid` \| `pending` \| `paid` |
| `aiAccessActive`, `aiAccessExpiresAt`, `aiAccessSource` | AI Study gate |
| `chatRestricted` | Moderation flag |
| `phone`, `phoneKey` | Unique phone identity |
| `birthday` | Month/day greeting |
| `image`, `imageUpdatedAt` | Avatar + 30-day change cooldown |
| Lock fields | Failed sign-in / unlock workflow |

## Complaints (`Complaint`)

Anonymous channel for department feedback.

| Field | Notes |
|-------|-------|
| `submittedBy` | ObjectId — **`select: false`**; never returned to admin APIs |
| `category` | `academics` \| `welfare` \| `facilities` \| `leadership` \| `harassment` \| `other` |
| `subject` | Optional, ≤120 chars |
| `message` | Required, ≤4000 chars |
| `status` | `new` \| `reviewing` \| `resolved` \| `dismissed` |
| `adminNote` | Internal only (not shown on student “mine” list) |

## Dues (`DuesSubmission`, `DuesQrScan`)

| Field | Notes |
|-------|-------|
| `user` | Submitter |
| `amount`, `currency` | Typically NGN from platform settings |
| `receiptUrl` | UploadThing image |
| `reference`, bank/session fields | Transfer metadata |
| `status` | `pending` \| `verified` \| `rejected` |

QR scan documents support pay-link analytics for finance staff.

## Elections

- **Election** — `draft` \| `open` \| `closed`; requirements object; self-vote flag; registration windows
- **Candidate**, **Ballot**, **ElectionFeed** — candidacy, votes, campaign feed posts

## Quizzes (competition system)

- **QuizCompetition** — `draft` \| `registration` \| `active` \| `completed` \| `archived`; modes `qualifier` \| `live` \| `hybrid`; stages with duration/proctoring/question IDs
- **QuizQuestion** — shared bank
- **QuizAttemptV2**, **QuizParticipant**, **QuizSession**, **QuizAuditLog**
- Legacy **Quiz** / **QuizAttempt** still available under `/api/quizzes/legacy`

## Chat

- **ChatThread** — participants; `pending` \| `accepted` \| `declined` \| `expired`; timed window (`CHAT_WINDOW_MS`, ~20 minutes)
- **ChatMessage** — text / image / pdf / audio kinds
- **ChatBlock**, **ChatReport** — block list and moderation queue

## Notifications

- **Notification** — types include `system`, `alert`, `broadcast`, `dues`, `election`, `chat`, `quiz`, `event`, `academic`, `learning`, `admin`, …
- Priority: `low` \| `normal` \| `high` \| `critical`
- **PushSubscription** — Web Push endpoints

## AI Study

Pipeline statuses (Phase 1):

`uploaded → queued → extracting → analysing → awaiting_review → published`

(+ legacy student-visible `ready`)

Related models: `AiStudyMaterial`, `AiProcessingJob`, `AiDocumentPage`, `AiTopicLesson`, `StudyProgress`.

## Content & ops

| Model | Purpose |
|-------|---------|
| `Article` | Editorial news |
| `AssociationEvent` / `Event` | Events (no tickets) |
| `LearningResource` | PDF / library items + bookmarks |
| `SponsorshipEnquiry` | Public sponsorship leads (`new` \| `reviewing` \| `accepted` \| `declined`) |
| `PlatformSettings` | Bank/dues/session public config |
| `CommandState` | Lockdowns, flags, banner, notes |
| `ActivityLog` | Admin audit trail |
| `LevelChangeRequest` | Student academic-level change queue |
| `NewsletterSubscriber` | Public newsletter |

## Indexing notes

Complaints index `createdAt`, `(status, createdAt)`, and `(submittedBy, createdAt)` for admin filters and per-user rate limits. Prefer similar compound indexes when adding high-churn collections.
