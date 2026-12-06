# Getting started

## Prerequisites

- [Bun](https://bun.sh) (primary runtime for workspaces and the API)
- Node/npm optional (frontend also works via npm scripts)
- MongoDB (Atlas or local)
- Accounts/tokens as needed: UploadThing, Groq, optional Resend, optional VAPID

## Install

From the repo root:

```bash
bun install

cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env   # if not present, create with values below
```

## Environment

### Backend (`backend/.env`)

| Variable | Required | Purpose |
|----------|----------|---------|
| `MONGO_URI` | yes | MongoDB connection string |
| `BETTER_AUTH_SECRET` | yes | Session signing secret |
| `BETTER_AUTH_URL` | yes | Auth origin (dev: `http://localhost:5000`) |
| `FRONTEND_URL` | yes | CORS + trusted origins (comma-separated) |
| `UPLOADTHING_TOKEN` | yes for uploads | File uploads |
| `GROQ_API_KEY` | for AI Study | Groq LLM |
| `GROQ_MODEL` | no | Default `qwen/qwen3.8-27b` |
| `GROQ_SAFE_INPUT_CHARS` | no | Soft input cap (~12000) |
| `RESEND_API_KEY` / `MAIL_FROM` | no | Password-reset email (logs link if unset) |
| `PORT` | no | Default `5000` |
| `TRUST_PROXY` | prod behind proxy | Set `1` so rate limits see real IPs |
| `NODE_ENV` | prod | `production` |
| `VAPID_*` | no | Web Push keys |

### Frontend (`frontend/.env`)

| Variable | Purpose |
|----------|---------|
| `VITE_API_URL` | API base **including** `/api` (dev: `http://localhost:5000/api`) |
| `VITE_AUTH_URL` | Optional; defaults from API URL host |
| `VITE_SOCKET_URL` | Optional Socket.IO origin |

## Run

```bash
# Both apps (from root)
bun run dev

# Or separately
bun run dev:backend    # http://localhost:5000
bun run dev:frontend   # http://localhost:5173

# Device testing via tunnel (backend)
bun run dev:tunnel
```

### Root scripts

| Script | Action |
|--------|--------|
| `dev` | Backend + frontend in parallel |
| `dev:frontend` / `dev:backend` | One package |
| `dev:tunnel` | Backend + ngrok on port 5000 |
| `build` | Build backend then frontend |
| `typecheck` | Typecheck all workspaces |
| `start:frontend` / `start:backend` | Production starts |

## Verify

1. Open `http://localhost:5173` — public site loads.
2. `GET http://localhost:5000/api/me` — returns session or null.
3. Register / login, then open `/app` as a student.
4. Staff accounts open `/dashboard` (students are redirected to `/app`).

## Next reading

- [Architecture](./architecture.md)
- [API overview](./api/README.md)
- [Deployment](./deployment.md) and [SECURITY.md](../SECURITY.md)
