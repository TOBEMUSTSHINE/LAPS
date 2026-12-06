# Deployment

This page complements [SECURITY.md](../SECURITY.md). Follow the security deploy checklist there; this doc covers env wiring and runtime shape.

## Runtime shape

| Service | Runtime | Default port |
|---------|---------|--------------|
| API + Socket.IO | Bun (`backend`) | `5000` (`PORT`) |
| Frontend | `react-router-serve` / host SPA | often `3000` (see `frontend/Dockerfile`) |

There is no root `docker-compose`. The frontend Dockerfile is a starting point; API hosting is typically a Bun-capable host (e.g. Render) with MongoDB Atlas.

## Production environment checklist

### Backend

- `NODE_ENV=production`
- `TRUST_PROXY=1` behind Nginx / Cloudflare / Caddy
- Strong unique `BETTER_AUTH_SECRET`
- `BETTER_AUTH_URL` = public API origin (`https://api…`)
- `FRONTEND_URL` = exact SPA origin(s), comma-separated
- `MONGO_URI` = production DB (separate from staging)
- `UPLOADTHING_TOKEN`, `GROQ_API_KEY` as needed
- Optional: `RESEND_API_KEY`, `MAIL_FROM`, VAPID keys

### Frontend build

- `VITE_API_URL=https://…/api`
- `VITE_AUTH_URL` / `VITE_SOCKET_URL` aligned (use `wss://` for sockets)

## Cross-origin auth

When SPA and API are on different sites:

1. Cookies use SameSite=`none` + Secure in production (Better Auth config).
2. CORS allowlist must include the SPA origin with credentials.
3. Bearer fallback (`set-auth-token` / `laps_auth_token`) covers WebKit ITP / iOS issues.

## Build & start

```bash
bun install
bun run build
bun run start:backend
bun run start:frontend
```

## Ops reminders

- HTTPS + HTTP→HTTPS redirect at the edge
- MongoDB IP allowlist + backups
- Keep `SECURITY.md` checklist current
- Prefer secret scanning + dependency audits in CI

## Related

- [Getting started](./getting-started.md)
- [Architecture](./architecture.md)
- [SECURITY.md](../SECURITY.md)
