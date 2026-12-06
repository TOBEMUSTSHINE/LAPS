# Features

How product modules map to routes and APIs.

## Public site

| Feature | Frontend | API |
|---------|----------|-----|
| Home / about | `/`, `/about` | mostly static + settings |
| News | `/news`, `/news/:slug` | `/api/articles` |
| Elections (browse) | `/elections` | `/api/elections` |
| Events | `/events` | `/api/events` |
| Learning intro | `/learning` | marketing |
| Sponsorship enquiry | `/sponsorship` | `POST /api/sponsorship` |
| Dues / pay | `/dues`, `/pay` | settings + QR scan logging |
| Physio Pulse | home widgets | `/api/public/physio-pulse` |
| Newsletter | footer / home | `POST /api/public/newsletter` |

## Membership & account

| Feature | Notes |
|---------|-------|
| Register | Better Auth signup + Physiotherapy rules, avatar, phone check |
| Login / reset | `/login`, forgot/reset password |
| Single-device sessions | `/api/sessions` + profile UI |
| Profile | `/app/profile` — birthday, theme, photo cooldown, level-change request |
| Matric review | Staff on student profile → `/api/users/:id/matric/review` |

## Dues

1. Student pays via bank transfer (details from `/api/settings`).
2. Uploads receipt → `POST /api/dues`.
3. Finance / admin verifies or rejects → updates `duesStatus`.
4. Paid dues unlock voting (`requireDues`) and can feed AI access auto-grant.

Student UI: `/app/dues` · Staff: `/dues-verification`.

## Learning library

Authenticated resources + bookmarks. Student `/app/learning` · Staff `/laps-resources`.

## AI Study

1. Academic staff uploads material → Mongo job queue.
2. Worker extracts / analyses via Groq.
3. Staff reviews topics → **publish**.
4. Students with `aiAccessActive` consume lessons and save progress.

Statuses: `uploaded → queued → extracting → analysing → awaiting_review → published`.

Student `/app/ai-study` · Staff `/laps-ai-study`.

## Quizzes & competitions

Qualifier / live / hybrid competitions, question bank, attempts, violations, leaderboards, live display board (`/quiz-display/:code`).

Student `/app/quizzes` · Staff `/laps-quizzes` · API `/api/quizzes`.

## Elections

Open elections, candidate registration, feed, voting (dues + voting unlock required), results.

Student `/app/elections` · Staff `/laps-elections`.

## Chat

Classmate discovery, request/accept flow, timed conversation window, blocks, reports.

Student `/app/messages` · Staff moderation `/laps-chat-moderation`.

Gated by Command Center `chat` lockdown and `chatRestricted` users.

## Anonymous complaints

Students submit category + message at `/app/complaints`. Identity is authenticated server-side for abuse control but **hidden from admin/superadmin APIs and UI**. Staff triage at `/laps-complaints`.

See [API reference — Complaints](./api/reference.md#complaints) and [Data model — Complaints](./data-model.md#complaints-complaint).

## Notifications

In-app inbox, preferences, optional Web Push, admin broadcasts by academic level / roles.

Student `/app/notifications` · Staff `/laps-notifications`.

## Command Center

Admins/superadmins: pulse, attention, health, lockdowns (`chat`, `voting`, `ai`, `registration`, …), feature flags, public banner, locked-user unlock, session revoke.

UI: `/laps-command` · API: `/api/superadmin`.

## Explicit exclusions

- No event ticket sales or ticket scanners
- No card/PCI dues gateway
- AI API cost is external; product grants access per student
