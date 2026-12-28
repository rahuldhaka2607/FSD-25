# CampusPlus — Smart Campus Management System

> Your campus, beautifully connected.

[![Live Website](https://img.shields.io/badge/Live%20Website-Vercel-256D60?style=flat-square)](https://campusplus-rahul-dhaka.vercel.app)
[![Backend Health](https://img.shields.io/badge/API%20Health-Render-496985?style=flat-square)](https://campusplus-api-rahul-dhaka.onrender.com/api/health)
[![Stack](https://img.shields.io/badge/Stack-MERN-217653?style=flat-square)](#technology-stack)

- **Verified Live Deployment:** https://campusplus-rahul-dhaka.vercel.app
- **Verified Backend Health Endpoint:** https://campusplus-api-rahul-dhaka.onrender.com/api/health
- **Official GitHub Repository:** https://github.com/rahuldhaka2607/FSD-25

A calm, modern MERN (MongoDB, Express.js, React.js, Node.js) academic management platform built as part of the B.Tech CSE Full Stack Development (FSD) Training Program at **ABES Engineering College**.

---

## Demo Access

Open **[CampusPlus](https://campusplus-rahul-dhaka.vercel.app)** and choose one of the three isolated one-click demonstration launchers on the landing page or sign-in screen:

- **Explore as Student** — View overall & subject attendance, simulate future classes in the Attendance Target Calculator, inspect assignments, preview/download GridFS PDFs, check the `Asia/Kolkata` weekly timetable, register for events, and search via `Ctrl+K`.
- **Explore as Faculty** — Mark or update session attendance, export attendance CSV reports, publish assignments, grade submissions with feedback, and upload study materials.
- **Explore as Administrator** — Review faculty approval requests, manage academic departments/sections/subjects, configure conflict-checked timetables, review audit logs, and inspect system preferences.

> Note: Sign out before switching between demonstration roles. The backend runs on Render's free tier, so the first request after inactivity includes a cold-start recovery screen while the server wakes up.

---

## Application Screenshots

| Landing Page (Light) | Student Overview |
| --- | --- |
| ![CampusPlus Landing](./screenshots/01-landing-light.png) | ![Student Dashboard](./screenshots/03-student-dashboard.png) |

| Faculty Workspace | Administrator Control Panel | Mobile Responsive View |
| --- | --- | --- |
| ![Faculty Dashboard](./screenshots/10-faculty-dashboard.png) | ![Admin Dashboard](./screenshots/12-admin-dashboard.png) | ![Mobile Dashboard](./screenshots/04-student-mobile.png) |

---

## Key Features & User Roles

- **Students:** Dynamic attendance analytics, 75% configurable Attendance Target Calculator, assignment submissions with resubmission history, study library with bookmarks and inline PDF preview, Monday–Saturday `Asia/Kolkata` timetable, campus event registrations, targeted announcements, notifications, and `Ctrl+K` global search.
- **Faculty:** Role-scoped class rosters, duplicate-safe attendance session marking (`Present`/`Absent`/`Leave` + Mark All Present), CSV exports, assignment publishing & file attachment uploads, submission grading & feedback, and study resource uploads.
- **Administrators:** Institution metrics, pending faculty approval queue, department/course/semester/section/subject setup, bulk section enrolments, faculty allocations, automatic timetable conflict detection (section, faculty, classroom, invalid intervals), event & announcement administration, activity audit logs, and demo-account isolation.
- **UI/UX & Accessibility:** "Calm Academic Workspace" design tokens with Light, Dark, and System modes, `Plus Jakarta Sans` + `Inter` typography, WCAG AA contrast, keyboard navigation, and verified zero-overflow responsiveness across `360px` to `1920px`.

---

## Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, TanStack Query, React Hook Form, Zod, Lucide React, Recharts, Framer Motion
- **Backend:** Node.js, Express.js, MongoDB Atlas, Mongoose ODM (21 models), JWT (`tokenVersion` invalidation), `bcryptjs`, Helmet, CORS, Express Rate Limit, Multer v2, Cloudinary / MongoDB GridFS persistent file storage
- **Testing:** Vitest, React Testing Library, Supertest, `mongodb-memory-server`, Playwright
- **Hosting:** Vercel (`MERN Project/client`), Render (`MERN Project/server`), MongoDB Atlas (`campusplus`)

---

## Folder Structure

```text
MERN Project/
├── client/          # React + Vite + Tailwind CSS SPA (Vercel root)
├── server/          # Express + Mongoose REST API + seed script (Render root)
├── docs/            # Project report, API, schema, architecture, testing & viva docs
├── screenshots/     # Verified production desktop & mobile captures
├── .env.example     # Sample environment configuration
├── package.json     # Unified workspace scripts
├── PROGRESS.md      # Milestone and verification log
└── render.yaml      # Render deployment blueprint
```

---

## Local Installation & Run Commands (Windows PowerShell)

```powershell
git clone https://github.com/rahuldhaka2607/FSD-25.git
cd "FSD-25\MERN Project"
npm install
# Configure server/.env using server/.env.example (local MongoDB or Atlas URI)
npm run seed
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`
- Health endpoint: `http://localhost:5000/api/health`

Run automated checks:

```powershell
npm run lint
npm test
npm run test:e2e
npm run build
```

---

## Documentation Index

- [01 · Project Report](./docs/01_PROJECT_REPORT.md)
- [02 · API Documentation](./docs/02_API_DOCUMENTATION.md)
- [03 · Database Schema](./docs/03_DATABASE_SCHEMA.md)
- [04 · System Architecture](./docs/04_SYSTEM_ARCHITECTURE.md)
- [05 · Installation Guide](./docs/05_INSTALLATION_GUIDE.md)
- [06 · Deployment Guide](./docs/06_DEPLOYMENT_GUIDE.md)
- [07 · Testing Report](./docs/07_TESTING_REPORT.md)
- [08 · Viva Questions & Answers](./docs/08_VIVA_QUESTIONS.md)
- [09 · Project Explanation (English & Hinglish)](./docs/09_PROJECT_EXPLANATION.md)
- [10 · Live Demonstration Script](./docs/10_DEMO_SCRIPT.md)

---

## Known Limitations & Future Scope

- **Free-Tier Cold Starts:** Render's free web service spins down after 15 minutes of inactivity; the client displays a cold-start recovery screen with retry support while the API wakes up.
- **Recovery Email Delivery:** Password recovery validates hashed 30-minute tokens in MongoDB; an external SMTP provider can be wired in future iterations to dispatch email links directly.

---

## Author

**Rahul Dhaka**  
B.Tech Computer Science and Engineering · ABES Engineering College  
GitHub: https://github.com/rahuldhaka2607
