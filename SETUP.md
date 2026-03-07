# Hospital Management System – Setup Guide

## Database

- **Database:** **MongoDB**
- **ORM:** Prisma (`provider = "mongodb"` in `server/prisma/schema.prisma`)

**Note:** The README mentions PostgreSQL, but the app is configured for **MongoDB**. Use the commands below.

---

## 1. Prerequisites

- **Node.js** 20+
- **MongoDB** (local or MongoDB Atlas)
- npm or yarn

---

## 2. Server (Backend) Setup

### 2.1 Install dependencies

```bash
cd server
npm install
```

### 2.2 Environment variables

```bash
cp .env.example .env
```

Edit `server/.env` and set at least:

- **DATABASE_URL** – MongoDB connection string  
  - Local: `mongodb://localhost:27017/hms_db`  
  - Atlas: `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<dbname>?retryWrites=true&w=majority`
- **JWT_SECRET** – secret for access tokens
- **JWT_REFRESH_SECRET** – secret for refresh tokens
- **PORT** – e.g. `3001` (default in .env.example)

### 2.3 Sync database schema (MongoDB)

MongoDB does **not** use `prisma migrate`. Use **db push** to apply the schema:

```bash
cd server
npx prisma generate
npx prisma db push
```

Optional npm scripts (if added to `package.json`):

- `npm run prisma:generate` – generate Prisma client  
- `npm run prisma:push` – push schema to MongoDB  

### 2.4 Seed database (roles, admin, sample data)

Creates roles, departments, **default admin user**, beds, lab tests, ICD codes:

```bash
cd server
npm run prisma:seed
```

Or:

```bash
npx ts-node prisma/seed.ts
```

### 2.5 Start backend

```bash
cd server
npm run start:dev
```

- API: **http://localhost:3001** (or your `PORT`)
- Swagger: **http://localhost:3001/api/docs**

---

## 3. Default admin (after seed)

After running the seed:

| Field    | Value                |
|----------|----------------------|
| **Email**    | `admin@hospital.com` |
| **Password** | `admin123`           |
| **Role**     | Super Admin          |

Use these to log in (e.g. from the client or via `POST /api/auth/login`).

---

## 4. Register more users (including another admin)

Use the **register** endpoint. Roles must already exist (they are created by the seed).

**Endpoint:** `POST /api/auth/register`  
**Body (JSON):**

```json
{
  "email": "newadmin@hospital.com",
  "password": "yourSecurePassword",
  "roleCode": "SUPER_ADMIN",
  "staffId": null
}
```

**Role codes** (from seed):  
`SUPER_ADMIN`, `RECEPTIONIST`, `DOCTOR`, `NURSE`, `ACCOUNTANT`, `LAB_TECHNICIAN`

- For a user linked to a staff record, set `staffId` to the staff document ID.
- Register is **public** (no auth required); restrict it in production (e.g. admin-only or disable).

Example with curl:

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin2@hospital.com","password":"admin123","roleCode":"SUPER_ADMIN"}'
```

---

## 5. Client (Frontend) Setup

The app has a **Vite + React** client in the `client/` folder.

### 5.1 Install and env

```bash
cd client
npm install
```

Create `client/.env` (or `.env.local`) and set:

```env
VITE_API_URL=http://localhost:3001/api
```

Use the same port as your server (`PORT` in `server/.env`).

### 5.2 Start client

```bash
cd client
npm run dev
```

Frontend runs at **http://localhost:5173** (Vite default).

---

## 6. Command summary

| Task              | Command (run from `server/`)        |
|-------------------|-------------------------------------|
| Generate Prisma   | `npx prisma generate`               |
| Sync schema (MongoDB) | `npx prisma db push`           |
| Seed DB (admin + data) | `npm run prisma:seed` or `npx ts-node prisma/seed.ts` |
| Prisma Studio     | `npx prisma studio` (e.g. http://localhost:5555) |
| Start backend     | `npm run start:dev`                 |

| Task         | Command (run from `client/`) |
|-------------|------------------------------|
| Start frontend | `npm run dev`             |

---

## 7. Full flow (first-time setup)

```bash
# 1. Backend
cd server
npm install
cp .env.example .env
# Edit .env: DATABASE_URL, JWT_SECRET, JWT_REFRESH_SECRET
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run start:dev

# 2. In another terminal – frontend
cd client
npm install
# Ensure .env has VITE_API_URL=http://localhost:3001/api
npm run dev
```

Then open **http://localhost:5173**, log in with **admin@hospital.com** / **admin123**.
