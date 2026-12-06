# Realtime & uploads

## Socket.IO

Server: `backend/src/lib/socket.ts` (same HTTP server as Express)  
Client: `frontend/app/lib/socket.ts`

### Connection auth

Handshake may carry:

- Session cookie
- `Authorization` header
- `handshake.auth.token`

CORS origins match `FRONTEND_URL`.

### Rooms

| Room | Who |
|------|-----|
| `user_{id}` | The authenticated user |
| `admin_room` / `staff_room` / `student_room` | Role-derived |
| `quiz_competition_{id}` | Authenticated quiz participants |
| `quiz_display_{CODE}` | Guests allowed (public boards) |

### Notable events

| Event | Purpose |
|-------|---------|
| `new_notification_{userId}` | Push in-app notification to a user |
| `notify_user_updated` | Profile / access changes |
| Quiz join / live control events | Competition display & lobby sync |

Set `VITE_SOCKET_URL` (and WSS in production) when the socket origin differs from the page origin.

## UploadThing

Router: `backend/src/lib/uploadthing.ts`  
Express mount: `/api/uploadthing` (rate-limited)  
Authenticated delete: `DELETE /api/uploadthing/delete`

### Endpoints

| Name | Use |
|------|-----|
| `signupAvatarUploader` | Registration photo |
| `profileAvatarUploader` | Profile photo (≈30-day cooldown) |
| `imageUploader` | General images |
| `pdfUploader` | Documents / learning / AI Study |
| `receiptUploader` | Dues receipts |
| `chatAudioUploader` | Chat voice notes |

Uploads validate MIME/size and magic-byte content signatures. `UPLOADTHING_TOKEN` must be set or uploads fail at runtime.

Frontend helpers: `frontend/app/lib/uploadthing.ts` + `useUploadThing` with Bearer session headers where required.
