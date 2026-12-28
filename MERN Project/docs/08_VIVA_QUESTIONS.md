# CampusPlus — 50 Essential Viva Questions & Answers

### 1. What is the MERN stack?
MERN stands for **MongoDB** (NoSQL document database), **Express.js** (Node.js backend web framework), **React.js** (component-based frontend UI library), and **Node.js** (JavaScript server runtime). CampusPlus uses JavaScript ES6+ across the entire stack.

### 2. Why did you choose React for the frontend?
React enables reusable, modular UI components (`Button`, `DataTable`, `StatCard`, `Modal`), declarative state updates, route-based lazy code splitting (`React.lazy`), and smooth integration with TanStack Query and Recharts.

### 3. What are React Hooks?
Hooks are built-in functions starting with `use` (such as `useState`, `useEffect`, `useMemo`, `useRef`, `useContext`) that allow functional components to manage local state, side effects, refs, and context without class components.

### 4. What is `useState` and how is it used in CampusPlus?
`useState` stores reactive component state and triggers re-renders on update. For example, in `StudentAttendancePage.jsx`, `useState` holds the Attendance Target Calculator slider value (`targetPercent`), `futureAttend`, and `futureMiss` simulation counts.

### 5. What is `useEffect` and how did you use it safely?
`useEffect` synchronizes components with external systems such as timers, keyboard listeners, or media queries. In `WorkspaceLayout.jsx`, it binds the global `Ctrl+K` shortcut and removes the listener in its cleanup function to prevent memory leaks.

### 6. Why did you add TanStack Query (`@tanstack/react-query`) alongside Axios?
TanStack Query manages server-state caching, loading/error states, automatic invalidation after mutations (e.g., refreshing attendance summaries right after faculty save marks), and periodic notification polling.

### 7. What is Express.js and why is it used?
Express is a lightweight web framework for Node.js that simplifies routing, middleware chaining, JSON parsing, error handling, and REST API construction (`server/src/app.js`).

### 8. What is middleware in Express?
Middleware functions have `(req, res, next)` access to the request-response cycle. CampusPlus chains `helmet`, `cors`, `express-rate-limit`, `cookieParser`, `authenticate`, `authorizeRoles`, `validateBody` (Zod), Multer upload middleware, and a centralized `errorHandler`.

### 9. What is a REST API?
A REST (Representational State Transfer) API exposes domain resources via standard HTTP methods (`GET`, `POST`, `PATCH`, `DELETE`), stateless authentication, predictable JSON payloads, and semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`).

### 10. What is MongoDB and why is it suitable for CampusPlus?
MongoDB is a document-oriented NoSQL database storing BSON documents. It handles nested structures cleanly (such as submission attempt histories and notification preference objects) while supporting Mongoose population and aggregation pipelines.

### 11. What is Mongoose and why use it over the raw MongoDB driver?
Mongoose is an Object Data Modeling (ODM) library that provides schema validation, type casting, custom methods (`comparePassword`), hooks, reference population, and declarative compound indexes across our 21 models.

### 12. What is JWT (JSON Web Token)?
A JWT is a cryptographically signed token (`header.payload.signature`) used for stateless authentication. CampusPlus signs `{ sub, role, isDemo, tokenVersion }` using `JWT_SECRET` in `tokenService.js`.

### 13. How does authentication work end-to-end in CampusPlus?
On login (`POST /api/auth/login`), the server verifies the email and password hash, issues a signed JWT in both an `httpOnly` cookie and JSON payload, and the client hydrates the active user via `GET /api/auth/me`.

### 14. How are passwords stored securely?
Passwords are never stored in plain text or encrypted reversibly. `User.hashPassword` uses `bcryptjs` with a random salt (`saltRounds = 10`), and `passwordHash` has `select: false` so queries never return it unless explicitly requested during login.

### 15. How does logout invalidate an existing JWT?
Each `User` stores a `tokenVersion` integer. Calling `POST /api/auth/logout` clears the cookie and increments `tokenVersion` in MongoDB, causing `authenticate` middleware to reject any previously issued token with `401`.

### 16. How does frontend communicate with backend in development and production?
Frontend sends Axios requests to `/api/*`. Locally, Vite proxies `/api` to `http://localhost:5000`; in production on Vercel, `vercel.json` rewrites `/api/:path*` to the Render backend (while `VITE_API_URL` is also supported).

### 17. How does role-based authorization (RBAC) work?
`authenticate` attaches `req.user` after verifying the JWT, and `authorizeRoles('faculty', 'admin')` checks `req.user.role` server-side before allowing access. Client routes also mirror these checks with `ProtectedRoute`.

### 18. How do you prevent users from granting themselves Admin privileges?
`registerSchema` only permits `'student'` and `'faculty'`, and `registerUser` explicitly rejects `role === 'admin'` with HTTP `403`. Faculty accounts start in `status: 'pending'` until approved by an administrator.

### 19. How are demonstration accounts isolated from production administration?
Seeded demo users carry `isDemo: true`. Server-side checks (`blockDemoAdminOnRealUsers` and `updateSystemSettings`) forbid demo administrators from modifying real non-demo accounts or altering global security settings.

### 20. How is attendance calculated?
`calculateAttendanceMetrics` divides attended sessions (`Present`) by total conducted sessions (`Present + Absent + Leave`). Against target $T$ (default `75%`), classes needed is $\lceil \frac{TC - A}{1 - T} \rceil$, and classes safe to miss is $\lfloor \frac{A - TC}{T} \rfloor$.

### 21. What mathematical edge cases does the attendance calculator handle?
It handles `0` conducted classes (avoids division by zero), `100%` targets once an absence exists (returns `canReachTarget: false`), and clamps slider/target bounds between `50%` and `95%` (up to `100%` in backend helper).

### 22. How do you prevent duplicate attendance records?
`AttendanceSession` enforces a compound unique index on `{ subject, section, dateKey, period }`, and `AttendanceRecord` enforces `{ session, student }`. Saving an existing date/period updates the session instead of creating duplicates.

### 23. How are files uploaded and persisted across Render restarts?
`multer.memoryStorage()` validates file extensions and sizes (`<= 10 MB` for documents, `<= 3 MB` for avatars), then `storageService.js` uploads to Cloudinary (if configured) or MongoDB **GridFS** (`campusplus_files`), streamed via `GET /api/files/:id`.

### 24. Why not store uploaded files on local server disk in production?
Free cloud containers such as Render use ephemeral filesystems that reset on redeploy or spin-down. GridFS inside MongoDB Atlas (or Cloudinary) guarantees uploaded PDFs and avatars persist permanently.

### 25. How do you track assignment statuses?
Each assignment resolves per student to `Pending`, `Overdue` (past `dueDate` with no submission), `Submitted`, `Submitted late` (submitted after `dueDate`), or `Graded` (once faculty awards marks and feedback).

### 26. How does assignment resubmission work?
When `allowResubmission` is enabled and the submission is not yet `Graded`, uploading a new file archives the previous submission metadata inside `submission.history[]` and increments `attemptNumber`.

### 27. How does timetable conflict detection work?
`detectTimetableConflicts` converts `HH:mm` times to minutes, rejects invalid ranges (`start >= end`), and queries existing slots on the same weekday for overlapping intervals across the same **section**, **faculty member**, or **classroom**.

### 28. Why is `Asia/Kolkata` configured as the default campus timezone?
Because CampusPlus targets an Indian college schedule, both backend clock helpers and frontend `TimetablePage` format dates and live current-class detection using `Intl.DateTimeFormat` with `timeZone: 'Asia/Kolkata'`.

### 29. How do you prevent event overbooking and duplicate registrations?
`EventRegistration` enforces a unique compound index on `{ event, user }`, and `registerForEvent` checks active registrations against `event.capacity` and `registrationDeadline` before confirming.

### 30. How are notifications generated and filtered by user preferences?
`notificationService.js` inspects each recipient's `notificationPreferences` (assignments, attendance, announcements, events, timetable) before inserting `Notification` documents into MongoDB.

### 31. How does global `Ctrl+K` search work?
Pressing `Ctrl+K` (or clicking the search bar) opens `GlobalSearchModal.jsx`, which debounces queries to `GET /api/dashboard/search?q=...` and searches authorized Assignments, Subjects, Study Resources, Events, and Announcements.

### 32. What is React Hook Form + Zod validation?
React Hook Form handles uncontrolled form performance with minimal re-renders, while `zodResolver` validates fields against shared declarative schemas before submitting to the API (which also re-validates on the server).

### 33. How did you implement Light, Dark, and System themes?
`tokens.css` defines semantic CSS custom properties under `:root` and `.dark`. `ThemeContext.jsx` syncs the selected mode (`localStorage`) and `prefers-color-scheme` media listener onto `document.documentElement`.

### 34. How is WCAG accessibility handled in the UI?
Interactive controls enforce `44px+` touch targets, visible `:focus-visible` rings, `aria-invalid`/`aria-describedby` form errors, semantic headings, keyboard `Escape` modal dismissal, and `prefers-reduced-motion` CSS rules.

### 35. What charts library is used and why?
`Recharts` (`AreaChart`, `BarChart`, `ResponsiveContainer`) renders responsive SVG data visualizations that adapt cleanly to CSS theme variables in both Light and Dark modes.

### 36. How does CSV report export work?
`GET /api/attendance/reports?format=csv` builds RFC-4180 escaped CSV rows on the backend (`buildAttendanceCsv`) and sets `Content-Disposition: attachment` so faculty and admins can download spreadsheets directly.

### 37. What is `Helmet` and what does it protect against?
`helmet` sets security HTTP headers such as `X-Content-Type-Options: nosniff`, `X-Frame-Options`, and `Referrer-Policy` to reduce XSS, clickjacking, and MIME-sniffing risks.

### 38. How does `express-rate-limit` protect the API?
It caps repeated requests per IP (e.g., 60 auth requests per 15 minutes and 600 general `/api` requests per 15 minutes) to mitigate brute-force login attempts and abuse.

### 39. Why is `compression` enabled on Express?
`compression` gzips JSON responses over the wire, lowering bandwidth usage and improving dashboard load latency on mobile networks.

### 40. How does code splitting improve frontend performance?
Using `React.lazy` with `Suspense` plus manual Vite chunks (`vendor`, `query`, `charts`, `motion`) ensures the initial landing page only downloads what it needs instead of loading faculty/admin code upfront.

### 41. What is an idempotent seed script?
`server/scripts/seed.js` can be run repeatedly (`npm run seed`) without failing on duplicate keys or leaving partial data; it resets and populates a deterministic academic dataset every time.

### 42. How did you verify the backend without requiring an external database in CI?
`server/tests/setup.js` launches `mongodb-memory-server` (or local `mongod` binary) in-process, allowing Vitest + Supertest integration tests to execute against real Mongoose models and GridFS cleanly.

### 43. What does `ErrorBoundary` do in React?
`ErrorBoundary.jsx` catches unexpected rendering exceptions in child trees and shows a graceful recovery screen with a Reload button instead of a blank white page.

### 44. How is SPA routing handled on Vercel?
Because React Router handles paths like `/dashboard` and `/attendance` client-side, `client/vercel.json` includes a catch-all rewrite to `/index.html` so refreshing any nested route works without a `404`.

### 45. Why use `bcrypt`/`bcryptjs` instead of SHA-256 for passwords?
SHA-256 is fast and vulnerable to GPU brute-forcing. Bcrypt is intentionally slow (configurable cost factor) and embeds unique random salts to resist rainbow-table attacks.

### 46. What is the difference between authentication and authorization?
**Authentication** verifies *who* the user is (login + JWT verification in `authenticate`). **Authorization** verifies *what* they are allowed to do (`authorizeRoles` + ownership checks such as verifying a faculty member owns an assignment before grading).

### 47. How do Mongoose indexes improve performance?
Compound indexes like `{ student: 1, subject: 1, dateKey: -1 }` and `{ recipient: 1, isRead: 1, createdAt: -1 }` let MongoDB resolve dashboard queries using index scans instead of full collection scans.

### 48. What happens if two requests try to register for the last seat of an event?
`EventRegistration` enforces a unique index `(event, user)` against duplicates, and `registerForEvent` checks active count against `capacity` before inserting.

### 49. How does `ActivityLog` support accountability?
Administrative and key faculty actions (creating users, approving faculty, updating settings, marking attendance, publishing assignments) write structured audit entries to `ActivityLog` viewable in Admin Reports & Logs.

### 50. How is CampusPlus deployed publicly?
The React frontend (`MERN Project/client`) builds via Vite and deploys on **Vercel**; the Express API (`MERN Project/server`) runs on **Render**; and persistent data plus GridFS files are hosted in **MongoDB Atlas**.
