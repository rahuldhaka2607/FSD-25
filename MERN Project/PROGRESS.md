# CampusPlus Development Progress

- **Repository:** https://github.com/rahuldhaka2607/FSD-25
- **Project Directory:** `MERN Project/`
- **Baseline Commit (before CampusPlus):** `481c5d43ae878547ae3ceb35a54deead6cf92ce2`

## Completed Phases
- Workspace initialization, ESLint/Prettier setup, and local MongoDB connectivity
- Design system (`Calm Academic Workspace`), Light/Dark/System themes, reusable UI & form components
- Complete 21-model Mongoose schema & persistent Cloudinary/GridFS storage adapter
- Authentication, RBAC, password recovery, session `tokenVersion` invalidation, and demo isolation
- Student Dashboard, Attendance Target Calculator, Assignment Submission Workflow, Digital Study Library, Bookmarks, Weekly Timetable (`Asia/Kolkata`), Campus Events, Announcements, Notifications, and `Ctrl+K` Global Search
- Faculty Portal (Attendance marking + CSV export, Assignment creation/grading, Study Resource uploads, Student performance directory)
- Administrator Portal (User & Faculty Approvals, Academic Structure & Allocations, Conflict-detecting Timetable, Event & Announcement Management, Activity Logs, Reports, System Preferences)
- Idempotent database seed script (30 students, 5 faculty, 6 subjects, 45 attendance sessions, assignments, PDFs, timetable, events)
- Automated Unit, Integration, Component, and Playwright E2E tests + Visual Screenshot QA & Refinements
- Vercel SPA/API rewrite config (`client/vercel.json`) and Render blueprint (`render.yaml`)

## Production verification · 28 December 2026

[Open CampusPlus](https://campusplus-rahul-dhaka.vercel.app) · [Render health](https://campusplus-api-rahul-dhaka.onrender.com/api/health) · [Proxied health](https://campusplus-rahul-dhaka.vercel.app/api/health)

Both health endpoints returned production status `ok` with the Atlas database connected. The seed activity recorded 30 students, five faculty and six subjects. The frontend uses Vercel Hobby, the API uses Render Free and the database uses Atlas Free.

| Production check | Observed result |
| --- | --- |
| Student | 39 of 45 classes attended. Six more attended classes projected 45/51, or 88.2%. The timetable survived a direct page refresh. |
| Faculty | Four assigned classes and 30 enrolled students. The attendance view opened. |
| Administrator | The demo dashboard and activity log displayed seeded records. |
| Responsive layout | Desktop and 390 px mobile checks covered navigation, timetable, faculty overview and reports. |
| Session | Signed out between demo roles. |

No grades, attendance records or approvals were changed during these checks. Live file submission, password recovery and grading were not exercised. The [local testing report](docs/07_TESTING_REPORT.md) covers the earlier automated run.

Count project commits from the repository root, excluding unrelated coursework and the root README update.

```sh
git rev-list --count 481c5d43ae878547ae3ceb35a54deead6cf92ce2..origin/main -- "MERN Project/"
```
