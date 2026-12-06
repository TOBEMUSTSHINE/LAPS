# API reference

All paths are relative to `/api` unless noted. Auth keys: see [API overview](./README.md).

Role shortcuts used below:

- **admins** = `admin`, `superadmin`
- **academicStaff** = `academic_admin` (+ `academic_officer`), admins
- **electionStaff** = `election_admin` (+ `electoral_commissioner`), admins
- **duesStaff** = `dues_admin` (+ `finance_secretary`), admins
- **editors** = `content_editor` (+ `editor_in_chief`), admins
- **moderators** = `chat_moderator`, admins
- **memberStaff** = admins + all officer/moderator roles used on roster tools

---

## Auth (`/api/auth/*`)

Handled by **Better Auth** (rate-limited). Includes sign-up, sign-in, sign-out, session, password reset, and admin-plugin routes.

Also:

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/me` | public | Current session JSON or null |

---

## Public (`/api/public`)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/public/physio-pulse` | public + RL | Physio news pulse |
| GET | `/public/physio-pulse/read` | public + RL | Read one pulse item |
| POST | `/public/newsletter` | public + RL | Subscribe |
| GET | `/public/newsletter` | requireAuth + admins | List subscribers |
| POST | `/public/check-phone` | public + RL | Registration phone availability |

---

## Users (`/api/users`)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/users` | requireAuth + memberStaff | Paginated users (`role`, `page`, `limit`, `academicLevel`) |
| GET | `/users/stats` | requireAuth + memberStaff | Roster stats |
| GET | `/users/me/level-change` | requireAuth | Own level-change request |
| POST | `/users/me/level-change` | requireAuth | Request level change |
| GET | `/users/level-changes` | requireAuth + academicStaff | Review queue |
| POST | `/users/level-changes/:id/review` | requireAuth + academicStaff | Approve/reject |
| PUT | `/users/update/:id` | requireAuth + memberStaff | Allowlisted staff edit |
| POST | `/users/:id/matric/review` | requireAuth + academicStaff | Matric decision |
| POST | `/users/:id/ai-access` | requireAuth + academicStaff | Grant/revoke AI |
| GET | `/users/profile/:id` | requireAuth | Own profile or staff view |

---

## Activity logs (`/api/activity-logs`)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/activity-logs` | requireAuth + admins | List |
| POST | `/activity-logs/create` | requireAuth + admins | Create (prefer server `logActivity`) |

---

## Notifications (`/api/notifications`)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/notifications/vapid-public-key` | public | Web Push public key |
| GET | `/notifications` | requireAuth | List + unread |
| GET | `/notifications/preferences` | requireAuth | Get prefs |
| PUT | `/notifications/preferences` | requireAuth | Update prefs |
| POST | `/notifications/push/subscribe` | requireAuth | Save push subscription |
| DELETE | `/notifications/push/subscribe` | optionalAuth | Remove subscription |
| POST | `/notifications/broadcast` | requireAuth + admins | Broadcast by level/roles |
| POST | `/notifications/read-all` | requireAuth | Mark all read |
| POST | `/notifications/:id/read` | requireAuth | Mark one read |
| DELETE | `/notifications/:id` | requireAuth | Delete |

---

## Dues (`/api/dues`)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| POST | `/dues/qr-scan` | optionalAuth + RL | Log pay-QR open |
| GET | `/dues/qr-scans` | requireAuth + duesStaff | QR analytics |
| POST | `/dues` | requireAuth + RL | Submit receipt (`receiptUrl`, `reference`, amount/bank/session) |
| GET | `/dues/mine` | requireAuth | My submissions |
| GET | `/dues` | requireAuth + duesStaff | Admin queue |
| POST | `/dues/:id/verify` | requireAuth + duesStaff | Verify |
| POST | `/dues/:id/reject` | requireAuth + duesStaff | Reject |

---

## Settings (`/api/settings`)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/settings` | public | Platform / bank / dues settings |
| PUT | `/settings` | requireAuth + admins | Update |

---

## Learning resources (`/api/resources`)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/resources` | requireAuth | List |
| GET | `/resources/:id` | requireAuth | Detail |
| POST | `/resources` | requireAuth + academicStaff | Create |
| PUT | `/resources/:id` | requireAuth + academicStaff | Update |
| DELETE | `/resources/:id` | requireAuth + academicStaff | Delete |
| POST | `/resources/:id/bookmark` | requireAuth | Toggle bookmark |

---

## AI Study (`/api/ai-study`)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| POST | `/ai-study` | requireAuth + academicStaff | Upload material |
| GET | `/ai-study/admin/queue` | requireAuth + academicStaff | Processing queue |
| PATCH | `/ai-study/:id` | requireAuth + academicStaff | Update metadata / review |
| POST | `/ai-study/:id/publish` | requireAuth + academicStaff | Publish |
| POST | `/ai-study/:id/unpublish` | requireAuth + academicStaff | Unpublish |
| POST | `/ai-study/:id/reprocess` | requireAuth + academicStaff | Re-queue job |
| DELETE | `/ai-study/:id` | requireAuth + academicStaff | Delete |
| GET | `/ai-study` | requireAuth + requireAiAccess | Student list |
| GET | `/ai-study/:id` | requireAuth + requireAiAccess | Material |
| GET | `/ai-study/:id/pages` | requireAuth + requireAiAccess | Pages |
| GET | `/ai-study/:id/lessons` | requireAuth + requireAiAccess | Lessons |
| GET | `/ai-study/:id/topics/:topicId` | requireAuth + requireAiAccess | Topic lesson |
| GET | `/ai-study/:id/progress` | requireAuth + requireAiAccess | Progress |
| POST | `/ai-study/:id/progress` | requireAuth + requireAiAccess | Save progress |

---

## Elections (`/api/elections`)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/elections` | optionalAuth | Browse (drafts staff-only) |
| POST | `/elections` | requireAuth + electionStaff | Create |
| GET | `/elections/:id` | requireAuth | Detail |
| PUT | `/elections/:id` | requireAuth + electionStaff | Update |
| DELETE | `/elections/:id` | requireAuth + electionStaff | Delete |
| GET | `/elections/:id/results` | optionalAuth + RL | Tallies |
| POST | `/elections/:id/vote` | requireAuth + unlocked(voting) + requireDues + RL | Cast ballot |
| POST | `/elections/:id/register` | requireAuth | Self-register as candidate |
| GET | `/elections/:id/feed` | requireAuth | Campaign feed |
| POST | `/elections/:id/feed` | requireAuth + RL | Post to feed |
| DELETE | `/elections/:id/feed/:postId` | requireAuth + electionStaff | Remove post |
| POST | `/elections/:id/candidates` | requireAuth + electionStaff | Add candidate |
| PUT | `/elections/:id/candidates/:candidateId` | requireAuth + electionStaff | Update |
| DELETE | `/elections/:id/candidates/:candidateId` | requireAuth + electionStaff | Delete |

---

## Events (`/api/events`)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/events` | optionalAuth | List |
| GET | `/events/:id` | optionalAuth | Detail |
| POST | `/events` | requireAuth + editors | Create |
| PUT | `/events/:id` | requireAuth + editors | Update |
| DELETE | `/events/:id` | requireAuth + editors | Delete |

No ticketing endpoints by design.

---

## Articles (`/api/articles`)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/articles` | public | Published list |
| GET | `/articles/slug/:slug` | public | By slug |
| GET | `/articles/manage` | requireAuth + editors | Desk list |
| POST | `/articles` | requireAuth + editors | Create |
| PUT | `/articles/:id` | requireAuth + editors | Update |
| POST | `/articles/:id/publish` | requireAuth + editors | Publish |
| DELETE | `/articles/:id` | requireAuth + editors | Delete |

---

## Superadmin / Command (`/api/superadmin`)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/superadmin/banner` | public | Command banner |
| GET | `/superadmin/pulse` | requireAuth + admins | Ops pulse |
| GET | `/superadmin/attention` | requireAuth + admins | Attention items |
| GET | `/superadmin/health` | requireAuth + admins | Health |
| GET | `/superadmin/roles` | requireAuth + admins | Role coverage |
| GET | `/superadmin/academic-pulse` | requireAuth + admins | Academic pulse |
| GET | `/superadmin/locked-users` | requireAuth + admins | Locked accounts |
| POST | `/superadmin/lockdown` | requireAuth + admins | Feature lockdowns |
| PUT | `/superadmin/flags` | requireAuth + admins | Feature flags |
| PUT | `/superadmin/banner` | requireAuth + admins | Update banner |
| POST | `/superadmin/notes` | requireAuth + admins | Upsert note |
| POST | `/superadmin/users/:id/unlock` | requireAuth + admins | Unlock user |
| POST | `/superadmin/users/:id/ai-access` | requireAuth + admins | Set AI access |
| POST | `/superadmin/users/:id/revoke-sessions` | requireAuth + admins | Kill sessions |

---

## Chat (`/api/chat`)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/chat/classmates` | requireAuth | Discover peers |
| GET | `/chat/threads` | requireAuth | My threads |
| POST | `/chat/threads` | requireAuth + unlocked(chat) | Create thread |
| POST | `/chat/requests` | requireAuth + unlocked(chat) | Request chat |
| GET | `/chat/threads/:id` | requireAuth | Thread |
| POST | `/chat/threads/:id/accept` | requireAuth + unlocked(chat) | Accept |
| POST | `/chat/threads/:id/decline` | requireAuth + unlocked(chat) | Decline |
| GET | `/chat/threads/:id/messages` | requireAuth | Messages |
| POST | `/chat/threads/:id/messages` | requireAuth + unlocked(chat) | Send |
| GET | `/chat/blocks` | requireAuth | Block list |
| POST | `/chat/blocks` | requireAuth | Block user |
| DELETE | `/chat/blocks/:userId` | requireAuth | Unblock |
| POST | `/chat/reports` | requireAuth | Report |
| GET | `/chat/reports` | requireAuth + moderators | Moderation queue |
| POST | `/chat/reports/:id/resolve` | requireAuth + moderators | Resolve/dismiss |

---

## Sponsorship (`/api/sponsorship`)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| POST | `/sponsorship` | public + RL | Create enquiry (`name`, `email`, `message`, …) |
| GET | `/sponsorship` | requireAuth + admins | List (`?status=`) |
| PUT | `/sponsorship/:id` | requireAuth + admins | Update status / `adminNote` |

Statuses: `new` \| `reviewing` \| `accepted` \| `declined`.

---

## Complaints (`/api/complaints`)

Anonymous department feedback. Submitter is authenticated for rate limits, but **identity is never returned to admin clients**.

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| POST | `/complaints` | requireAuth + RL | Submit (`category`, optional `subject`, `message`) |
| GET | `/complaints/mine` | requireAuth | Student’s own history (no admin notes) |
| GET | `/complaints` | requireAuth + admins | Anonymous inbox (`?status=` `&category=`) |
| PUT | `/complaints/:id` | requireAuth + admins | Update `status` / `adminNote` |

**POST body**

```json
{
  "category": "academics",
  "subject": "Optional headline",
  "message": "At least 10 characters describing the concern."
}
```

Categories: `academics` \| `welfare` \| `facilities` \| `leadership` \| `harassment` \| `other`  
Statuses: `new` \| `reviewing` \| `resolved` \| `dismissed`

Admin list items are labeled anonymous and omit name, email, matric, and `submittedBy`.

---

## Quizzes (`/api/quizzes`)

### Competitions

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/quizzes` | requireAuth | List competitions |
| GET | `/quizzes/competitions` | requireAuth | List competitions |
| GET | `/quizzes/competitions/overview` | requireAuth + academicStaff | Staff overview stats |
| GET | `/quizzes/competitions/history/me` | requireAuth | My history |
| POST | `/quizzes/competitions` | requireAuth + academicStaff | Create |
| GET | `/quizzes/competitions/:id` | requireAuth | Detail |
| PUT | `/quizzes/competitions/:id` | requireAuth + academicStaff | Update |
| DELETE | `/quizzes/competitions/:id` | requireAuth + academicStaff | Delete |
| POST | `/quizzes/competitions/:id/register` | requireAuth | Register |
| POST | `/quizzes/competitions/:id/appeal` | requireAuth | Appeal DQ |
| POST | `/quizzes/competitions/:id/participants/:participantId/appeal-review` | requireAuth + academicStaff | Review appeal |
| GET | `/quizzes/competitions/:id/participants` | requireAuth + academicStaff | Participants |
| GET | `/quizzes/competitions/:id/leaderboard` | requireAuth | Leaderboard |
| GET | `/quizzes/competitions/:id/export` | requireAuth + academicStaff | Export |
| GET | `/quizzes/competitions/:id/attempts` | requireAuth + academicStaff | Stage attempts |

### Attempts

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| POST | `/quizzes/competitions/:id/attempts/start` | requireAuth | Start |
| GET | `/quizzes/attempts/:attemptId` | requireAuth | Get attempt |
| POST | `/quizzes/attempts/:attemptId/answer` | requireAuth | Save answer |
| POST | `/quizzes/attempts/:attemptId/submit` | requireAuth | Submit |
| POST | `/quizzes/attempts/:attemptId/violation` | requireAuth | Report violation |
| GET | `/quizzes/attempts/:attemptId/timer` | requireAuth | Sync timer |

### Question bank

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/quizzes/questions` | requireAuth + academicStaff | List |
| POST | `/quizzes/questions` | requireAuth + academicStaff | Create |
| POST | `/quizzes/questions/import` | requireAuth + academicStaff | Import |
| GET | `/quizzes/questions/:id` | requireAuth + academicStaff | Get |
| PUT | `/quizzes/questions/:id` | requireAuth + academicStaff | Update |
| DELETE | `/quizzes/questions/:id` | requireAuth + academicStaff | Delete |

### Live sessions

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| POST | `/quizzes/competitions/:id/live/session` | requireAuth + academicStaff | Create/get session |
| GET | `/quizzes/competitions/:id/live/session` | requireAuth | Get session |
| POST | `/quizzes/competitions/:id/live/join` | requireAuth | Join lobby |
| GET | `/quizzes/live/display/:code` | optionalAuth | Public display board |
| POST | `/quizzes/live/sessions/:sessionId/start` | requireAuth + academicStaff | Start live |
| POST | `/quizzes/live/sessions/:sessionId/publish` | requireAuth + academicStaff | Next question |
| POST | `/quizzes/live/sessions/:sessionId/open-answering` | requireAuth + academicStaff | Open answers |
| POST | `/quizzes/live/sessions/:sessionId/close-answering` | requireAuth + academicStaff | Close answers |
| POST | `/quizzes/live/sessions/:sessionId/reveal` | requireAuth + academicStaff | Reveal |
| POST | `/quizzes/live/sessions/:sessionId/pause` | requireAuth + academicStaff | Pause |
| POST | `/quizzes/live/sessions/:sessionId/end` | requireAuth + academicStaff | End |
| POST | `/quizzes/live/sessions/:sessionId/answer` | requireAuth | Submit live answer |
| GET | `/quizzes/live/sessions/:sessionId/current` | requireAuth | Current question |

### Legacy quizzes

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/quizzes/legacy` | requireAuth | List |
| POST | `/quizzes/legacy` | requireAuth + academicStaff | Create |
| GET | `/quizzes/legacy/:id` | requireAuth | Get |
| PUT | `/quizzes/legacy/:id` | requireAuth + academicStaff | Update |
| DELETE | `/quizzes/legacy/:id` | requireAuth + academicStaff | Delete |
| POST | `/quizzes/legacy/:id/attempt` | requireAuth | Attempt |
| GET | `/quizzes/legacy/:id/attempts` | requireAuth | My attempts |

---

## Sessions (`/api/sessions`)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/sessions` | requireAuth | List my sessions |
| POST | `/sessions/enforce-single-device` | requireAuth | Revoke other devices |
| DELETE | `/sessions/:id` | requireAuth | Revoke one |

---

## UploadThing

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| * | `/uploadthing` | UploadThing handler + RL | Multipart uploads |
| DELETE | `/uploadthing/delete` | requireAuth | Delete uploaded file |

See [Realtime & uploads](../realtime-and-uploads.md).
