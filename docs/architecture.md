# Architecture

## Overview

LAPS is a Bun monorepo with two packages:

| Package | Stack | Responsibility |
|---------|-------|----------------|
| `frontend` | React Router 7, Vite, Tailwind v4, shadcn/ui, TanStack Query, Better Auth client | Public marketing site, student app (`/app`), staff desk (`/dashboard`, `/laps-*`) |
| `backend` | Bun, Express 5, MongoDB/Mongoose, Better Auth, Socket.IO, UploadThing, Groq | REST API under `/api`, auth, realtime, uploads, AI Study job worker |

```text
┌─────────────────┐     cookies / Bearer      ┌──────────────────────┐
│  React Router   │ ─────────────────────────► │  Express + Better    │
│  Vite frontend  │ ◄──── JSON / set-auth ──── │  Auth + Mongoose     │
│                 │                            │                      │
│  Socket.IO      │ ◄────── realtime ───────── │  Socket.IO (same HTTP│
│  client         │                            │  server)             │
└─────────────────┘                            └──────────┬───────────┘
                                                          │
                                                          ▼
                                                   MongoDB Atlas
                                                          │
                                    UploadThing ◄─────────┤
                                    Groq (AI Study) ◄─────┘
```

## Backend request pipeline

Entry: `backend/src/server.ts`

1. **Trust proxy** when `TRUST_PROXY=1` or `NODE_ENV=production`
2. **CORS** — `FRONTEND_URL` allowlist, credentials on, exposes `set-auth-token`
3. **Helmet** — CORP cross-origin; CSP off (edge/CDN); HSTS in prod
4. **cookie-parser**, **JSON / urlencoded** (256kb)
5. **morgan** in development
6. **Better Auth** mounted at `/api/auth/*` (rate-limited)
7. Domain routers under `/api/*`
8. API 404 + centralized error handler (no stacks in production)

On listen + successful Mongo connect, the server starts:

- Elapsed events purge
- AI Study background worker (Mongo-backed job queue)

### Layer map

| Layer | Path |
|-------|------|
| Config / DB | `backend/src/config/db.ts` |
| Auth / roles / notify / socket | `backend/src/lib/` |
| Middleware | `backend/src/middleware/` |
| Routes | `backend/src/routes/` |
| Controllers | `backend/src/controllers/` |
| Models | `backend/src/models/` |

### Mounted API prefixes

| Prefix | Domain |
|--------|--------|
| `/api/auth/*` | Better Auth |
| `/api/me` | Current session dump |
| `/api/public` | Physio Pulse, newsletter, phone check |
| `/api/users` | Roster, matric, AI access, level change |
| `/api/activity-logs` | Admin audit |
| `/api/notifications` | In-app + push prefs + broadcast |
| `/api/dues` | Receipts + verification + QR analytics |
| `/api/settings` | Platform / bank settings |
| `/api/resources` | Learning library |
| `/api/ai-study` | AI Study pipeline + student consume |
| `/api/elections` | Elections, vote, feed |
| `/api/events` | Association events |
| `/api/articles` | Editorial news |
| `/api/superadmin` | Command Center |
| `/api/chat` | Messaging + moderation |
| `/api/sponsorship` | Sponsorship enquiries |
| `/api/complaints` | Anonymous department complaints |
| `/api/quizzes` | Competitions + live + legacy |
| `/api/sessions` | Device sessions |
| `/api/uploadthing` | Uploads + delete |

## Frontend surfaces

Route table: `frontend/app/routes.ts`

### Public (`routes/public/`)

Home, about, news, elections, events, learning intro, sponsorship, dues, pay dues.

### Auth (`routes/auth/` + login/register)

Login, register, forgot/reset password.

### Student app (`/app/*`, `routes/student/`)

Gated by session + `canAccessStudentApp`. Shell: top bar, bottom tabs (Home / Learn / AI / Quiz / Chat), command banner, notification realtime.

Also: elections, events, messages, notifications, profile, dues, **anonymous complaints**.

### Staff desk (`routes/protected/`)

Gated by staff roles via `nav-config.ts`. Students hitting `/dashboard` redirect to `/app`.

Includes: dashboard, admins, students, activities, dues verification, and `/laps-*` modules (events, elections, resources, articles, command, chat moderation, sponsorship, **complaints**, notifications, quizzes, settings, AI study).

### Standalone

`/quiz-display/:code` — public/guest live quiz board.

### Client patterns

| Concern | Location |
|---------|----------|
| Typed API helpers | `frontend/app/lib/api.ts` |
| Auth headers / cookies | `frontend/app/lib/auth-token.ts` (`withAuth`) |
| Better Auth client | `frontend/app/lib/auth-client.ts` |
| Socket client | `frontend/app/lib/socket.ts` |
| Role helpers | `frontend/app/lib/roles.ts` |
| Shared types | `frontend/app/types.ts` |
| React Query | `QueryClientProvider` in `app/root.tsx` |

## Cross-cutting concerns

### Authorization gates

See [Roles & auth](./roles-and-auth.md). Middleware: `requireAuth`, `optionalAuth`, `checkRole`, `requireDues`, `requireAiAccess`, `requireUnlocked`.

### Notifications

`backend/src/lib/notify.ts` writes Mongo notifications, emits Socket.IO (`new_notification_{userId}`), and optionally Web Push. Helpers: `notifyUser`, `notifyMany`, `notifyAllStudents`, `notifyStudentsByLevel`, `notifyAllAdmins`.

### Brand / UI

- Fonts: Manrope (body), Syne (display)
- Primary navy `#012360`, deep `#0d357d`, soft rose accent `#f7e6ec`
- Tokens in `frontend/app/app.css`; public shell CSS vars in `routes/public/shell/PublicStyles.tsx`

## Design decisions (product)

Documented in the root README and enforced in code:

- **No** event ticketing / payment gateways for tickets
- **No** online dues card gateway — bank transfer + receipt verification only
- AI Study usage is metered externally; access is granted per student (`aiAccessActive`)
- Physiotherapy-department membership only at signup
- Single active device session can be enforced by the student
