# LAPS security

Security controls for the Lead City Association of Physiotherapy Students platform (`laps.online`).

Related docs: [Documentation index](./docs/README.md) · [Deployment](./docs/deployment.md) · [Roles & auth](./docs/roles-and-auth.md)

## Stack assumptions

- Frontend: React Router 7 + Vite + Better Auth client (cookie sessions)
- Backend: Bun + Express 5 + MongoDB + Better Auth + UploadThing + Socket.IO + Groq
- Dues: bank transfer + receipt verification (**no card gateway / PCI card storage**)

## Implemented in code

| Area | Control |
|------|---------|
| Transport | HSTS (prod), secure cookies in prod, trust proxy when enabled |
| Headers | Helmet (`X-Content-Type-Options`, frame deny, referrer policy); CSP left to reverse proxy / CDN for the SPA |
| CORS | Explicit `FRONTEND_URL` allowlist (comma-separated) |
| Auth sessions | Better Auth HttpOnly cookies; `SameSite=Lax`; secure in production |
| Auth abuse | Sign-in / sign-up rate limits; account lockout after failed attempts |
| Registration | Honeypot, Physiotherapy-only department, phone uniqueness, required avatar |
| Profile updates | Better Auth `/update-user` strips privileged fields; photos via UploadThing cooldown |
| Staff user edits | Allowlisted fields; role / dues / AI / matric only via admin or dedicated routes |
| Authorization | `requireAuth`, `checkRole`, `requireDues`, `requireAiAccess`, `requireUnlocked` |
| Activity logs | Create is admin-only; actor taken from session (no client `userId`) |
| Uploads | UploadThing MIME/size + content signature guard; route rate limit |
| Public abuse | Rate limits on phone check, newsletter, sponsorship, dues submit, auth |
| Socket.IO | Session-aware connections; role rooms derived server-side; guests limited to quiz display boards |
| Errors | Production responses do not expose stacks / driver messages |
| NoSQL | Dangerous `$` / `.` keys stripped on staff updates; search regex escaped |
| Secrets | `.env` gitignored; use `.env.example` only |

## Deploy checklist (ops)

- [ ] HTTPS only + HTTP→HTTPS redirect at reverse proxy / host
- [ ] Valid TLS certs with auto-renewal
- [ ] WSS for Socket.IO (same HTTPS origin or `VITE_SOCKET_URL=wss://…`)
- [ ] Set `NODE_ENV=production`, `TRUST_PROXY=1`, strong `BETTER_AUTH_SECRET`
- [ ] Production `FRONTEND_URL` / `BETTER_AUTH_URL` / `VITE_API_URL` / `VITE_SOCKET_URL`
- [ ] MongoDB network allowlist + strong DB credentials; separate prod/dev DBs
- [ ] Encrypted backups + restore tested
- [ ] Optional: Cloudflare WAF / DDoS in front of API + SPA
- [ ] Dependabot / `bun audit` / `npm audit` on a schedule
- [ ] Secret scanning in CI (e.g. Gitleaks)

## Deferred / follow-up

| Item | Why deferred |
|------|----------------|
| Admin MFA | Product decision + Better Auth MFA wiring |
| Email verification at signup | Needs mail deliverability + UX |
| Full CSP on API responses | SPA + UploadThing + Socket need careful allowlists; prefer edge CSP |
| Malware scanning of uploads | Needs third-party scanner; content-type/magic-byte guard is in place |
| CAPTCHA on register | Honeypot + rate limits first |
| Formal pen-test / ZAP in CI | Process / tooling outside this change set |
| NDPA account export/deletion UI | Privacy policy + product workflow |

## Reporting

Report suspected vulnerabilities privately to the LAPS technical admins. Do not open public issues with exploit details.
