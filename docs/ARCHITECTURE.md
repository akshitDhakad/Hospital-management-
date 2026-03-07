# HMS – Production, Scaling & Real-Time

This document covers production readiness, PWA, real-time features, global search, and scaling toward microservices.

---

## 1. Production readiness

- **Backend:** NestJS, Prisma, session-based auth, validation, CORS, env-based config.
- **Frontend:** React, Vite, session cookies, auth guards, role-based routes.
- **PWA:** Offline-capable app with service worker and cache (see §3).
- **Real-time:** Socket.IO gateway for live notifications (and optional chat) (see §4).
- **Global search:** Single search bar queries patients, staff, OPD, and IPD (see §5).

For production:

- Set `NODE_ENV=production`, strong `SESSION_SECRET`, `FRONTEND_URL` / `CORS_ORIGIN`.
- Use HTTPS; ensure cookies use `secure` and correct `sameSite`.
- Run DB migrations; avoid `prisma db push` in prod where possible.
- Put the app behind a reverse proxy (e.g. Nginx) and optionally a process manager (e.g. PM2).

---

## 2. Scaling and microservices

The current design is a **modular monolith**: one NestJS app and one React app, with clear modules (patients, OPD, IPD, billing, lab, auth, admin, search, notifications).

### Scaling the monolith first

- **Horizontal scaling:** Run multiple instances of the API behind a load balancer.
- **Session store:** Sessions are in the DB (PrismaSessionStore). All instances share the same store, so sticky sessions are not required for session affinity.
- **WebSockets:** Socket.IO with multiple servers needs an **adapter** (e.g. Redis adapter) so that `emitToUser` / `broadcast` work across instances. See [Socket.IO Redis adapter](https://socket.io/docs/v4/redis-adapter/).
- **Database:** Use connection pooling and read replicas if needed (Prisma + your DB docs).

### Splitting into microservices later

When you need to scale by domain or team, you can split by bounded context:

| Service        | Responsibility              | Data / API                    |
|----------------|-----------------------------|--------------------------------|
| **Auth**       | Login, sessions, users, roles | Users, roles, sessions         |
| **Patients**   | Registration, demographics, documents | Patients, patient_documents   |
| **OPD**        | OPD visits, prescriptions   | OPD records, prescriptions    |
| **IPD**        | Admissions, beds, progress  | IPD admissions, beds, progress notes |
| **Billing**    | OPD/IPD bills, payments     | Bills, payments               |
| **Laboratory** | Tests, requests, results    | Lab tests, requests           |
| **Notifications** | Real-time events, push   | Socket.IO + optional DB       |
| **Search**     | Global search API           | Reads from other services or a search index |

Implementation options:

1. **API gateway** (e.g. Kong, Nginx, or NestJS gateway) in front of each service; same frontend, different base paths or subdomains.
2. **Event bus** (e.g. RabbitMQ, Redis Streams, Kafka) for cross-service events (e.g. “Patient created” → search index, notifications).
3. **Shared DB per service** or **DB per service** with events for consistency, depending on how far you go with DDD.
4. **Search:** Either a dedicated search service that calls other services’ read APIs or maintains a search index (e.g. Elasticsearch) updated via events.

Start by extracting one high-load or clearly bounded module (e.g. Billing or Notifications) and keep the rest in the monolith until needed.

---

## 3. PWA and offline

- **Plugin:** `vite-plugin-pwa` (Vite).
- **Config:** `client/vite.config.ts` – PWA plugin with manifest and Workbox.
- **Manifest:** App name, theme, icons, `display: standalone`, `start_url: /`.
- **Caching:** Workbox caches JS/CSS/HTML and static assets; `NetworkFirst` for `/api/*` (with timeout) so the app works offline with cached API responses where available.

Add real PWA icons under `client/public/icons/` (e.g. `icon-192.png`, `icon-512.png`) so install prompts and home screen icons look correct.

---

## 4. Real-time (notifications and chat)

### Backend

- **Module:** `server/src/notifications/` – `NotificationsGateway` (Socket.IO).
- **Adapter:** `main.ts` uses `IoAdapter` so NestJS uses Socket.IO.
- **Auth:** Client sends `auth: { userId }` on connect; gateway joins each client to `user:${userId}`.
- **API:** Inject `NotificationsGateway` and call `sendNotification(userId, { id, type, title, message, link })` to push a real-time notification to that user. Use `broadcast()` for system-wide messages.

### Frontend

- **Socket:** `SocketProvider` (socket-context) connects to `VITE_SOCKET_URL` with `auth: { userId }`.
- **Notifications:** `RealtimeNotificationListener` subscribes to the `notification` event and pushes payloads into `NotificationProvider` (addNotification). The existing notifications popover and badge show them; optional browser Notification API is already used when permission is granted.
- **Chat:** Socket already exposes `sendMessage`, `joinChat`, `leaveChat`, `onMessage`. Backend can add a ChatGateway that handles these events and stores messages (e.g. in DB) and re-emits to the right room.

Set `VITE_SOCKET_URL` to the same origin as the API (e.g. `https://api.yourdomain.com`) or the root URL of the backend so the Socket.IO client connects to the same server.

---

## 5. Global search

- **Backend:** `GET /api/search?q=...&limit=...` – `SearchModule` / `SearchService` query patients (UHID, name, mobile), staff (name, employeeId, designation), OPD records (token, patient name, complaint/diagnosis), IPD admissions (admission number, patient name, status). Results are returned grouped by type.
- **Frontend:** Header search bar (full-width overlay) with debounced input; calls `api.globalSearch(q)` and shows grouped results (Patients, Staff, OPD, IPD). Selecting a result navigates to the relevant list page (e.g. `/patients`, `/opd`, `/ipd`, `/admin` for staff). Optional: deep links to detail pages when those routes exist (e.g. `/patients/:id`).

---

## 6. Environment variables

**Backend (.env):**

- `DATABASE_URL`, `SESSION_SECRET`, `NODE_ENV`
- `PORT`, `FRONTEND_URL` / `CORS_ORIGIN`

**Frontend (.env):**

- `VITE_API_URL` – API base URL (e.g. `https://api.yourdomain.com/api`).
- `VITE_SOCKET_URL` – Socket.IO server URL (e.g. same as API origin without `/api`).

---

## 7. Summary

| Feature           | Status  | Where / how                                      |
|------------------|--------|---------------------------------------------------|
| PWA + offline    | Done   | vite-plugin-pwa, manifest, Workbox in client     |
| Real-time notifs | Done   | NotificationsGateway + SocketProvider + listener |
| Chat (backend)   | Ready  | Same socket; add ChatGateway + persistence        |
| Global search    | Done   | GET /api/search + header Searchbar                |
| Microservices    | Doc    | ARCHITECTURE.md – scale monolith first, then split |

To make the app “full” production-ready: add health checks, structured logging, rate limiting, and monitoring (e.g. Prometheus + Grafana), and ensure backups and disaster recovery for the database and any queues you introduce.
