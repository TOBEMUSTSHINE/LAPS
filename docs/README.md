# LAPS documentation

Official docs for the **Lead City Association of Physiotherapy Students** platform (`laps.online`).

This folder is the technical source of truth for architecture, APIs, roles, data, and operations. Product overview still lives in the [root README](../readme.md). Security controls and the deploy checklist live in [SECURITY.md](../SECURITY.md).

## Contents

| Doc | Description |
|-----|-------------|
| [Getting started](./getting-started.md) | Install, env, run locally, monorepo scripts |
| [Architecture](./architecture.md) | System design, packages, request flow, UI surfaces |
| [Roles & auth](./roles-and-auth.md) | Better Auth, sessions, role families, gates |
| [API overview](./api/README.md) | Base URL, auth headers, conventions |
| [API reference](./api/reference.md) | Full HTTP endpoint catalogue |
| [Data model](./data-model.md) | Mongo collections and important fields |
| [Features](./features.md) | Product modules and how they map to code |
| [Realtime & uploads](./realtime-and-uploads.md) | Socket.IO rooms/events and UploadThing |
| [Deployment](./deployment.md) | Production env, hosting notes, ops links |

## Quick orientation

```text
lcaps/
├── frontend/     React Router 7 + Vite (public site, /app student, staff desk)
├── backend/      Bun + Express 5 + MongoDB + Better Auth + Socket.IO
├── docs/         ← you are here
├── readme.md     Product overview
└── SECURITY.md   Security controls + deploy checklist
```

| Surface | URL (local) | Audience |
|---------|-------------|----------|
| Public site | `http://localhost:5173/` | Visitors |
| Auth | `/login`, `/register`, … | Everyone |
| Student app | `/app/*` | Students & officers |
| Staff desk | `/dashboard`, `/laps-*` | Admins & officers |
| API | `http://localhost:5000/api` | Clients |
| Auth API | `http://localhost:5000/api/auth/*` | Better Auth |

## Conventions in these docs

- **Auth column:** `public` · `optionalAuth` · `requireAuth` · `checkRole([...])` · plus gates like `requireDues`, `requireAiAccess`, `requireUnlocked(...)`.
- **Roles:** Prefer new officer names (`editor_in_chief`, `academic_officer`, …). Legacy aliases still work — see [Roles & auth](./roles-and-auth.md).
- Paths are relative to the API base unless noted (`/dues` means `GET/POST http://localhost:5000/api/dues`).
