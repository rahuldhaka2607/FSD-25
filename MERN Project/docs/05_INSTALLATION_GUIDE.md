# CampusPlus — Local Installation & Setup Guide

## Prerequisites

- **Node.js:** v20 LTS or newer (verified on Node.js v26.15.1 & npm 11.21.3)
- **MongoDB:** Local MongoDB Server (`mongod`) or a MongoDB Atlas connection string
- **Git:** Version control CLI

## 1. Clone the Repository

```powershell
git clone https://github.com/rahuldhaka2607/FSD-25.git
cd "FSD-25\MERN Project"
```

## 2. Install Workspace Dependencies

Installing from `MERN Project/` installs root scripts as well as `client/` and `server/` dependencies automatically:

```powershell
npm install
```

## 3. Configure Environment Variables

Create `MERN Project/server/.env` based on `MERN Project/server/.env.example`:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/campusplus
JWT_SECRET=replace_with_a_long_random_secret_string_at_least_32_chars
JWT_EXPIRES_IN=7d
JWT_COOKIE_NAME=campusplus_token
CLIENT_URL=http://localhost:5173
ALLOWED_ORIGINS=http://localhost:5173
CAMPUS_TIMEZONE=Asia/Kolkata
```

Create `MERN Project/client/.env` (optional for local dev since Vite proxies `/api` to `http://localhost:5000`):

```env
VITE_API_URL=/api
VITE_APP_NAME=CampusPlus
```

## 4. Seed Demonstration Data

Ensure MongoDB is running, then run the idempotent seed script:

```powershell
npm run seed
```

This creates 30 fictional students, 5 active faculty members, 1 pending faculty approval, 1 restricted demo admin, 1 system admin, 6 core subjects, attendance history, assignments, downloadable PDF study resources, a Mon–Sat timetable, campus events, announcements, and notifications.

## 5. Run Locally (Windows PowerShell)

Start both backend API (`http://localhost:5000`) and React frontend (`http://localhost:5173`) with one command:

```powershell
npm run dev
```

Verify backend health at `http://localhost:5000/api/health`.

## 6. Available Scripts (`MERN Project/package.json`)

| Script | Description |
| --- | --- |
| `npm run dev` | Starts Express API and Vite dev server concurrently |
| `npm run build` | Builds optimized Vite production bundle in `client/dist` |
| `npm start` | Starts Express API in production mode |
| `npm run seed` | Seeds demonstration data idempotently into MongoDB |
| `npm test` | Runs Vitest unit/integration tests on server and client |
| `npm run lint` | Runs ESLint across server and client workspaces |
