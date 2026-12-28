# CampusPlus — 5-Minute Live Demonstration Script

**Presenter:** Rahul Dhaka (B.Tech CSE, ABES Engineering College)  
**Target Duration:** ~5 minutes

---

### Minute 0:00 – 0:45 | Introduction & Landing Page
- Open the live CampusPlus URL.
- Highlight the **Calm Academic Workspace** design (sage green `#256D60`, Plus Jakarta Sans + Inter typography, Light/Dark theme toggle).
- Briefly scroll through Core Features, Student/Faculty workflows, and FAQ accordion.
- Point out that zero fake statistics or placeholder testimonials are used.

### Minute 0:45 – 2:15 | Student Experience (Demo Login)
- Click **Explore as Student** on the landing page.
- Show the Student Dashboard (`/dashboard`): dynamic attendance percentage, weekly Recharts attendance trend, subject breakdown, today's classes, and pending assignments.
- Navigate to **Attendance** (`/attendance`): demonstrate the **Attendance Target Calculator** by adjusting the slider and simulating future attended/missed classes.
- Navigate to **Assignments** (`/assignments`): open an assignment, show status badges (`Graded`, `Submitted`, `Pending`, `Overdue`), and demonstrate file download/submission.
- Open **Study Resources** (`/resources`): filter by category, toggle a bookmark, and click **Preview** to show the inline PDF viewer served from persistent storage.
- Open **Timetable** (`/timetable`) & **Campus Events** (`/events`): show `Asia/Kolkata` live class status and register/cancel on an event.
- Press **`Ctrl+K`** to show Global Search across assignments, subjects, resources, and events.

### Minute 2:15 – 3:30 | Faculty Experience
- Click **Sign Out**, then choose **Faculty Demo** on `/login`.
- On `/faculty`, show assigned classes and pending evaluations count.
- Open **Attendance** (`/faculty/attendance`): pick a section/subject, show pre-loaded roster, click **Mark all present** or toggle statuses, save, and click **Export CSV**.
- Open **Assignments** (`/faculty/assignments`): open **Submissions** on an assignment and demonstrate awarding marks and feedback.

### Minute 3:30 – 4:30 | Administrator Control & Conflict Detection
- Click **Sign Out**, then choose **Admin Demo**.
- Show `/admin` Control Panel metrics and recent activity audit logs.
- Open **Users & Approvals** (`/admin/users`): show the pending faculty approval queue and explain how demo admin isolation protects non-demo production records.
- Open **Timetable Administration** (`/admin/timetable`): attempt to schedule an overlapping slot for a busy faculty member or room to demonstrate live **conflict detection (`409 Conflict`)**.

### Minute 4:30 – 5:00 | Architecture, Testing & Wrap-Up
- Mention the **21 Mongoose models**, **MongoDB GridFS / Cloudinary persistent uploads**, **Vitest + Supertest + Playwright automated tests**, and live health endpoint (`/api/health`).
- Invite questions from the evaluator.
