# LAPS Digital Platform

Official digital home for the **Lead City Association of Physiotherapy Students** (`laps.online`).

## Documentation

Full technical docs live in [`docs/`](./docs/README.md):

- [Getting started](./docs/getting-started.md)
- [Architecture](./docs/architecture.md)
- [API reference](./docs/api/reference.md)
- [Roles & auth](./docs/roles-and-auth.md)
- [Data model](./docs/data-model.md)
- [Security & deploy checklist](./SECURITY.md)

## Features

- Public site: home, about, news, elections, events, learning intro, sponsorship, dues
- Student registration with provisional matriculation
- Single active device session enforcement
- QR / dues journey with bank-transfer receipt upload and admin verification
- Student dashboard, learning library, paid AI study assistant (upload → extract → topic review → publish)
- Election portal (profiles, live feed, self-voting allowed)
- School/association events listing (**no ticketing**)
- In-app notifications, moderated chat, sponsorship enquiries
- Editorial news, media library, quizzes
- Admin tools: students, dues, elections, resources, content, chat moderation, settings
- Matric review and AI access grant/revoke on student profiles

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React Router 7, Vite, Tailwind, Better Auth client |
| Backend | Bun, Express 5, MongoDB, Better Auth, Groq, UploadThing, Socket.IO (AI Study uses an in-process Mongo job queue) |

## Monorepo

Bun workspaces at the repo root:

| Package | Path |
|---------|------|
| `frontend` | React Router 7 public + dashboards |
| `backend` | Express API on Bun |

```bash
# One install from the repo root
bun install

# Backend env
cp backend/.env.example backend/.env   # fill MONGO_URI, secrets, GROQ_API_KEY, UploadThing

# Run apps (from root)
bun run dev:backend    # API :5000
bun run dev:frontend   # typically http://localhost:5173

# Or both (background-friendly shells may prefer separate terminals)
bun run dev:backend
bun run dev:frontend
```

## Roles

`student`, `content_editor`, `election_admin`, `dues_admin`, `academic_admin`, `chat_moderator`, `admin`, `superadmin`

Public signups default to `student`.

## PRD exclusions

- No event ticket purchasing or ticket gateways
- No online dues payment gateway — bank transfer + manual receipt verification only
- AI API usage is metered separately; grant `aiAccessActive` per student after approval

## AI Study statuses (Phase 1)

`uploaded → queued → extracting → analysing → awaiting_review → published`

- Students only see `published` and legacy `ready`
- Failed jobs support admin **Reprocess** (Mongo-backed queue, 3 attempts)
- Learning library and Quizzes remain separate modules

## Client inputs still required

Dues amount and bank details, matric verification process, election rules, academic levels and PDFs, AI access pricing/budget, sponsorship copy, and confirmation whether quizzes ship in v1.
