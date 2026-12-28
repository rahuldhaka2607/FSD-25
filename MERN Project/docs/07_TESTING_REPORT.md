# CampusPlus — Automated & Browser Testing Report

## Summary of Test Suites

All automated test suites executed after the final code refinements in `MERN Project/`:

| Suite | Tooling | Scope | Result |
| --- | --- | --- | --- |
| Backend Unit Tests | Vitest | Attendance metrics edge cases, CSV escaping, timetable interval overlap | **6 / 6 passed** |
| Backend Integration Tests | Vitest + Supertest + MongoDB | Auth, RBAC, faculty approval, logout tokenVersion, password reset, attendance upsert, assignment GridFS upload/download/grading, timetable conflicts, event capacity | **10 / 10 passed** |
| Frontend Component Tests | Vitest + React Testing Library | Button, Input password toggle & errors, ThemeToggle, LandingPage hero & demo actions, attendance projection helper | **5 / 5 passed** |
| End-to-End Browser Tests | Playwright (Chromium) | Landing light/dark toggle, Student Demo -> Dashboard -> Attendance Calculator -> Timetable, Faculty Demo & Admin Demo | **3 / 3 passed** |
| Responsive & Console Audit | Playwright Viewport Scanner | 15 checks across 360px, 390px, 768px, 1366px, and 1440px (light/dark/dashboards) | **15 / 15 passed (0 console errors, 0 horizontal overflow)** |

## Commands Used

```powershell
cd "C:\Users\rahul\Desktop\FSD-25\MERN Project"
npm run lint
npm test
npm run test:e2e
npm run build
```

## Key Verifications Covered

- **Authentication & Authorization:** Verified `401` on invalid credentials or logged-out tokens, `403` when students hit admin routes, `403` on pending faculty logins, `403` when demo admins attempt to mutate non-demo users, and blocking `admin` self-registration.
- **Database Integrity:** Verified unique compound indexes prevent duplicate attendance sessions (`POST /api/attendance/sessions` updates existing date/period cleanly) and duplicate event registrations (`409 Conflict`).
- **Persistent File Storage:** Verified multipart PDF submission upload to GridFS and subsequent retrieval via `GET /api/files/:id`.
- **Production Build & Linting:** Verified `eslint` exits `0` with zero errors/warnings across both `server/` and `client/`, and `vite build` generates split production chunks cleanly.
