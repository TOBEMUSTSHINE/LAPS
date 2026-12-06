# API overview

Base URL (local): `http://localhost:5000/api`  
Auth handler: `http://localhost:5000/api/auth/*`  
Full catalogue: [API reference](./reference.md)

## Authentication

Most routes require a Better Auth session.

**Send both when possible:**

1. Cookie session (`credentials: "include"`)
2. `Authorization: Bearer <token>` if available

Frontend helper: `withAuth()` in `frontend/app/lib/auth-token.ts`.

| Pattern | Meaning |
|---------|---------|
| **public** | No session required |
| **optionalAuth** | Works logged out; attaches user if present |
| **requireAuth** | 401 without session |
| **checkRole([...])** | 403 unless role matches (aliases expanded) |
| **requireDues** | Paid dues (students) |
| **requireAiAccess** | AI Study entitlement |
| **requireUnlocked(key)** | Feature not locked by Command Center |

## Conventions

- JSON request/response (`Content-Type: application/json`) unless UploadThing multipart
- Errors: `{ "message": "…" }` with appropriate HTTP status
- IDs are Mongo ObjectId strings
- Role allow-lists use **preferred or legacy** names; families expand automatically

## Current session

```http
GET /api/me
```

Returns the Better Auth session object or null when logged out.

## Client helpers

Typed wrappers live in `frontend/app/lib/api.ts` (e.g. `createComplaint`, `listCompetitions`, `getMyDues`). Prefer those from the SPA; this reference documents the wire format for any client.

## Rate limiting

Global/auth limits are defined in `backend/src/server.ts`. Additional per-route limits protect:

- Sign-in / sign-up
- Phone check, newsletter, sponsorship, complaints
- Dues submit / QR scan
- Election vote / feed / results
- UploadThing

`429` responses mean “slow down / try later.”

## Next

→ [Full API reference](./reference.md)
