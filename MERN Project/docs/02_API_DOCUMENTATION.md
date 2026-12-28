# CampusPlus — REST API Documentation

**Base URL (Local):** `http://localhost:5000/api`  
**Authentication:** HTTP-only cookie (`campusplus_token`) and/or `Authorization: Bearer <jwt>` header.  
**Content-Type:** `application/json` (or `multipart/form-data` for file uploads).

---

## 1. Health & Files

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Returns service status, environment, MongoDB state, and IST timezone |
| `GET` | `/api/files/:id` | Public (opaque ObjectId) | Streams stored file from GridFS (`?download=1` sets attachment disposition) |

---

## 2. Authentication (`/api/auth`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a student (active immediately) or faculty (`pending` approval); blocks `admin` self-registration |
| `POST` | `/api/auth/login` | Public | Authenticate with email/password and receive JWT + HTTP-only cookie |
| `POST` | `/api/auth/demo` | Public | Sign into isolated demo workspace (`student`, `faculty`, or `admin`) |
| `POST` | `/api/auth/forgot-password` | Public | Generate SHA-256 hashed 30-minute recovery token |
| `POST` | `/api/auth/reset-password` | Public | Reset password using valid recovery token and invalidate old JWTs |
| `GET` | `/api/auth/me` | Authenticated | Return current populated user profile |
| `POST` | `/api/auth/logout` | Authenticated | Increment `tokenVersion` and clear auth cookie |
| `POST` | `/api/auth/change-password` | Authenticated | Change password for non-demo accounts |
| `POST` | `/api/auth/deactivate` | Authenticated | Self-deactivate non-demo user account |

---

## 3. Profile (`/api/profile`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/profile` | Authenticated | Get user profile along with enrolled or assigned subjects |
| `PATCH` | `/api/profile` | Authenticated | Update name, phone, bio, designation, and notification preferences |
| `POST` | `/api/profile/avatar` | Authenticated | Upload avatar (`PNG/JPG/WEBP`, max 3 MB) via Cloudinary or GridFS |

---

## 4. Academic Structure (`/api/academics`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/academics/structure` | Authenticated | Fetch active departments, courses, semesters, sections, and subjects |
| `POST` | `/api/academics/departments` | Admin | Create department |
| `POST` | `/api/academics/courses` | Admin | Create course |
| `POST` | `/api/academics/semesters` | Admin | Create semester |
| `POST` | `/api/academics/sections` | Admin | Create section |
| `POST` | `/api/academics/subjects` | Admin | Create subject |
| `PATCH` | `/api/academics/subjects/:id` | Admin | Update subject details |
| `DELETE` | `/api/academics/subjects/:id` | Admin | Archive subject (`isActive: false`) |
| `GET` | `/api/academics/enrollments` | Auth (scoped) | List enrollments scoped to student/faculty/admin |
| `POST` | `/api/academics/enrollments` | Admin | Upsert single student-subject enrollment |
| `POST` | `/api/academics/enrollments/bulk-section` | Admin | Bulk enroll active section students into a subject |
| `DELETE` | `/api/academics/enrollments/:id` | Admin | Remove enrollment |
| `GET` | `/api/academics/faculty-assignments` | Faculty, Admin | View faculty subject-section allocations |
| `POST` | `/api/academics/faculty-assignments` | Admin | Assign faculty to subject and section |
| `DELETE` | `/api/academics/faculty-assignments/:id` | Admin | Remove faculty allocation |

---

## 5. Attendance (`/api/attendance`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/attendance/my-summary?target=75` | Student | Overall attendance, subject breakdown, 14-day trend, target projections, and history |
| `GET` | `/api/attendance/roster` | Faculty, Admin | Enrolled roster for `subjectId` + `sectionId` (prefilled if session exists) |
| `GET` | `/api/attendance/sessions` | Faculty, Admin | List recorded attendance sessions |
| `POST` | `/api/attendance/sessions` | Faculty, Admin | Create or update attendance session (`Present`/`Absent`/`Leave`) without duplicates |
| `GET` | `/api/attendance/reports` | Faculty, Admin | Aggregated attendance report (`?format=csv` returns downloadable CSV) |

---

## 6. Assignments & Submissions (`/api/assignments`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/assignments` | Authenticated | Scoped list with computed statuses (`Pending`, `Submitted`, `Overdue`, `Submitted late`, `Graded`) |
| `POST` | `/api/assignments` | Faculty, Admin | Create assignment with optional attachment (`multipart/form-data`) |
| `PATCH` | `/api/assignments/:id` | Faculty, Admin | Edit authorized assignment |
| `DELETE` | `/api/assignments/:id` | Faculty, Admin | Delete authorized assignment and its submissions |
| `POST` | `/api/assignments/:id/submit` | Student | Upload submission file (`file`), track late flag and resubmission history |
| `GET` | `/api/assignments/:id/submissions` | Faculty, Admin | View all submissions for an authorized assignment |
| `PATCH` | `/api/assignments/:id/submissions/:submissionId/grade` | Faculty, Admin | Award marks (`<= maxMarks`) and feedback, trigger student notification |

---

## 7. Study Resources & Bookmarks (`/api/resources`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/resources` | Authenticated | Filter by `subjectId`, `semesterId`, `category`, `search`, `sort` |
| `GET` | `/api/resources/bookmarks` | Authenticated | Fetch user's bookmarked study resources |
| `POST` | `/api/resources` | Faculty, Admin | Upload file or external reference URL |
| `PATCH` | `/api/resources/:id` | Faculty, Admin | Update authorized resource metadata |
| `DELETE` | `/api/resources/:id` | Faculty, Admin | Delete authorized resource and stored file |
| `POST` | `/api/resources/:id/download` | Authenticated | Increment download count and return file URL |
| `POST` | `/api/resources/:id/bookmark` | Authenticated | Toggle personal bookmark |

---

## 8. Timetable, Events, Announcements, Notifications & Dashboards

- **Timetable (`/api/timetable`):** `GET /`, `POST /` (Admin, checks time validity plus section, faculty, and classroom conflicts), `PATCH /:id` (Admin), `DELETE /:id` (Admin).
- **Events (`/api/events`):** `GET /`, `GET /my-registrations`, `POST /` (Admin), `PATCH /:id` (Admin), `DELETE /:id` (Admin), `POST /:id/register`, `POST /:id/cancel`, `GET /:id/participants` (Faculty, Admin).
- **Announcements (`/api/announcements`):** `GET /`, `POST /` (Admin, Faculty), `PATCH /:id`, `DELETE /:id`, `POST /:id/read`.
- **Notifications (`/api/notifications`):** `GET /`, `POST /read-all`, `PATCH /:id/read`.
- **Dashboards & Search (`/api/dashboard`):** `GET /student`, `GET /faculty`, `GET /search?q=...`.
- **Admin (`/api/admin`):** `GET /overview`, `GET /users`, `POST /users`, `PATCH /users/:id/status`, `PATCH /users/:id`, `GET /activity-logs`, `GET /reports`, `GET /settings`, `PATCH /settings`.
