# Roles & authentication

## Better Auth

Backend config: `backend/src/lib/auth.ts`  
Frontend client: `frontend/app/lib/auth-client.ts`

| Topic | Behavior |
|-------|----------|
| Adapter | MongoDB |
| Credentials | Email/password (min 8) |
| Plugins | Admin plugin, Bearer plugin (iOS / cross-origin fallback) |
| Default role | `student` |
| Better Auth admin roles | `admin`, `superadmin` |
| Cookies | HttpOnly; SameSite `lax` (dev) / `none` (prod); Secure in prod |
| Session | `auth.api.getSession({ headers })` |

Clients should send **cookies** (`credentials: "include"`) and may also send **`Authorization: Bearer <token>`** (stored as `laps_auth_token` after login when the API returns `set-auth-token`).

## Middleware

| Middleware | File | Effect |
|------------|------|--------|
| `requireAuth` | `middleware/auth.ts` | 401 if no session; attaches `req.user` / `req.session` |
| `optionalAuth` | same | Continues with or without user |
| `checkRole([...])` | `middleware/checkRole.ts` | 403 unless role is in allow-list **after** `expandRoles` |
| `requireDues` | `middleware/requireDues.ts` | Student must have `duesStatus === "paid"` (staff bypass) |
| `requireAiAccess` | `middleware/requireAiAccess.ts` | `aiAccessActive` (+ expiry / auto-grant from paid dues); respects AI lockdown |
| `requireUnlocked(key)` | `middleware/requireUnlocked.ts` | Blocks when Command Center lockdown is on for that feature |

## Role catalogue

Canonical type: `backend/src/lib/roles.ts` (mirrored on the frontend).

### Preferred names

| Role | Desk / capability |
|------|-------------------|
| `student` | Student app `/app` |
| `editor_in_chief` | Articles, events |
| `academic_officer` | Resources, AI Study, quizzes, matric, level-change |
| `electoral_commissioner` | Elections |
| `finance_secretary` | Dues verification |
| `chat_moderator` | Chat reports |
| `admin` | Platform ops, sponsorship, complaints, broadcasts, Command |
| `superadmin` | Same as admin + highest privilege |

### Legacy aliases (still valid)

`checkRole` expands families so either name works:

| Family | Members |
|--------|---------|
| content | `content_editor`, `editor_in_chief` |
| academic | `academic_admin`, `academic_officer` |
| election | `election_admin`, `electoral_commissioner` |
| dues | `dues_admin`, `finance_secretary` |
| chat | `chat_moderator` |
| admin | `admin`, `superadmin` |

Legacy `"user"` is treated as student-app access on the frontend.

## Frontend access

| Helper | Purpose |
|--------|---------|
| `canAccessStudentApp(role)` | Student shell |
| `canUseOfficerDesk(role)` | Switch to staff desk |
| `homePathForRole(role)` | `/app` vs `/dashboard` |
| `nav-config.ts` | Per-route ACL for desk |
| `admin-nav.ts` | Desk tab visibility |

Protected layout: if the current path has a nav config and the user’s role is not allowed → toast + redirect.

## Registration & lockout

Signup rules (auth hooks):

- Physiotherapy-only department
- Nigerian phone uniqueness (`phoneKey`)
- Required avatar
- Honeypot field `website`
- Respects Command Center **registration** lockdown

Sign-in: progressive lockout after failed attempts (`LOCK_AFTER_ATTEMPTS`). Superadmins can unlock users via Command Center.

## Privileged fields

- Client `/update-user` strips privileged fields (role, dues, AI, matric, etc.)
- Staff edits go through allowlisted `/api/users/update/:id` or dedicated routes (`matric/review`, `ai-access`, superadmin unlock)
