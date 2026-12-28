# CampusPlus | FSD Project Report

**Developer:** Rahul Dhaka  
**Course:** B.Tech Computer Science and Engineering · ABES Engineering College  
**Live Website:** https://campusplus-rahul-dhaka.vercel.app  
**API Health Endpoint:** https://campusplus-api-rahul-dhaka.onrender.com/api/health  
**Repository:** https://github.com/rahuldhaka2607/FSD-25

---

## 1. Abstract & Problem Statement

Students frequently rely on disconnected spreadsheets, chat groups, and notice boards to track attendance percentages, assignment deadlines, timetable updates, and study notes. **CampusPlus** consolidates these academic workflows into a single calm, responsive MERN application serving Students, Faculty members, and Administrators from a unified MongoDB Atlas database.

## 2. Objectives & Functional Requirements

| Role | Core Capabilities | Expected Outcome |
| --- | --- | --- |
| **Student** | View attendance analytics & target calculator, submit assignments, preview/download study PDFs, inspect `Asia/Kolkata` timetable, register for events, search via `Ctrl+K` | Clear academic visibility and timely submissions |
| **Faculty** | Mark/edit class attendance, export CSV reports, publish & grade assignments, upload notes/manuals, publish section notices | Accurate, permission-scoped class administration |
| **Administrator** | Approve pending faculty accounts, configure departments/sections/subjects, manage conflict-free timetables, monitor audit logs & system settings | Consistent campus structure and safe governance |

### Non-Functional Requirements
- Responsive layout across `360px` to `1920px` without horizontal overflow.
- WCAG AA accessible contrast across Light (`#F5F8F7` / `#256D60`) and Dark (`#111B1D` / `#79C8B1`) themes.
- Server-side JWT + role-based authorization (`tokenVersion` invalidation, Zod validation, rate limiting, Helmet security headers, and demo-account isolation).
- Resilient Render free-tier cold-start loading and retry UX (`ColdStartScreen`).

## 3. Architecture & Database Design

React and Vite serve the SPA on Vercel (`MERN Project/client`). Client `/api/*` requests proxy via `vercel.json` to the Express API on Render (`MERN Project/server`), keeping authentication cookies and GridFS file downloads same-origin. Mongoose models 21 normalized collections in MongoDB Atlas with compound unique indexes preventing duplicate attendance sessions, duplicate enrollments, and event overbooking. See [03_DATABASE_SCHEMA.md](03_DATABASE_SCHEMA.md) and [04_SYSTEM_ARCHITECTURE.md](04_SYSTEM_ARCHITECTURE.md).

## 4. Implementation & Attendance Target Formula

Against a configurable attendance target $T$ (default $75\%$), given $A$ attended classes out of $C$ conducted classes:
- Additional classes needed when below target ($T < 1$): $\lceil \frac{T \cdot C - A}{1 - T} \rceil$
- Classes safe to miss when at or above target: $\lfloor \frac{A - T \cdot C}{T} \rfloor$

For example, attending $14$ of $20$ classes yields $70\%$; attending the next $4$ consecutive classes increases the record to $18 / 24 = 75\%$.

## 5. Screenshots

![Student dashboard](../screenshots/03-student-dashboard.png)

[Landing page](../screenshots/01-landing-light.png) · [Mobile view](../screenshots/04-student-mobile.png) · [Faculty attendance](../screenshots/11-faculty-attendance.png) · [Administrator dashboard](../screenshots/12-admin-dashboard.png)

## 6. Testing, Limitations & Conclusion

- **Automated Verification:** 16 server unit/integration tests, 6 React component tests, and 3 Playwright browser flows pass with 0 ESLint errors/warnings and a clean Vite production build.
- **Production Audit:** Verified live on Vercel, Render, and MongoDB Atlas across all three demo roles, signup/profile/password/deactivation, GridFS PDF preview, and 8 responsive viewports.
- **Limitations & Future Work:** Render free-tier containers spin down after inactivity (handled gracefully via cold-start recovery UI); adding external SMTP delivery for password-reset emails and real-time WebSocket notifications are natural next steps.

[Installation Guide](05_INSTALLATION_GUIDE.md) · [Deployment Guide](06_DEPLOYMENT_GUIDE.md) · [Testing Report](07_TESTING_REPORT.md) · [Demo Script](10_DEMO_SCRIPT.md)
