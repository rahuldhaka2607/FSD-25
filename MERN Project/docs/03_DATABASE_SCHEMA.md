# CampusPlus — Database Schema & Relationships

CampusPlus uses **MongoDB** with **Mongoose ODM**, organized across **21 normalized collections** with explicit references, validation rules, and compound unique indexes to prevent orphaned or duplicate records.

## Entity Relationship Overview

```mermaid
erDiagram
    Department ||--o{ Course : offers
    Department ||--o{ Section : contains
    Department ||--o{ Subject : administers
    Semester ||--o{ Section : runs
    Semester ||--o{ Subject : schedules
    User ||--o{ Enrollment : enrolls
    Subject ||--o{ Enrollment : includes
    User ||--o{ FacultyAssignment : teaches
    Subject ||--o{ FacultyAssignment : assigned_to
    Section ||--o{ FacultyAssignment : assigned_section
    AttendanceSession ||--o{ AttendanceRecord : contains
    User ||--o{ AttendanceRecord : tracks
    Assignment ||--o{ Submission : receives
    User ||--o{ Submission : submits
    Resource ||--o{ Bookmark : saved_by
    User ||--o{ Bookmark : saves
    Event ||--o{ EventRegistration : books
    User ||--o{ EventRegistration : registers
    User ||--o{ Notification : receives
```

## Collection Catalog (21 Mongoose Models)

1. **`User`** (`server/src/models/User.js`)
   - Stores `fullName`, unique lowercase `email`, `passwordHash` (`select: false`), `role` (`student` | `faculty` | `admin`), `status` (`active` | `pending` | `deactivated`), `isDemo`, `studentId` / `employeeId` (sparse unique), references to `Department`, `Course`, `Semester`, `Section`, `notificationPreferences`, `tokenVersion`, and hashed password-reset fields.
2. **`Department`** (`Department.js`): Unique `name` and uppercase `code`, `headName`, `isActive`.
3. **`Course`** (`Course.js`): Unique `code`, `name`, ref to `Department`, `durationSemesters`.
4. **`Semester`** (`Semester.js`): `number`, `label`, `academicYear`, `isCurrent`, compound unique `(number, academicYear)`.
5. **`Section`** (`Section.js`): Unique `code`, `name`, refs to `Department`, `Course`, `Semester`, compound unique `(department, semester, name)`.
6. **`Subject`** (`Subject.js`): Unique `code`, `name`, `credits`, `type` (`Theory` | `Lab` | `Elective`), refs to `Department` & `Semester`.
7. **`Enrollment`** (`Enrollment.js`): Links `student`, `subject`, `department`, `semester`, `section` with unique index `(student, subject, semester)`.
8. **`FacultyAssignment`** (`FacultyAssignment.js`): Links `faculty`, `subject`, `section`, `semester`, `department` with unique index `(faculty, subject, section, semester)`.
9. **`AttendanceSession`** (`AttendanceSession.js`): Lecture session metadata (`subject`, `section`, `semester`, `faculty`, `dateKey`, `period`, `topic`, counts) with unique index `(subject, section, dateKey, period)` preventing duplicate class sessions.
10. **`AttendanceRecord`** (`AttendanceRecord.js`): Per-student attendance entry (`session`, `student`, `subject`, `section`, `dateKey`, `period`, `status`: `Present` | `Absent` | `Leave`) with unique index `(session, student)`.
11. **`Assignment`** (`Assignment.js`): `title`, `instructions`, `subject`, `section`, `semester`, `faculty`, `maxMarks`, `dueDate`, `allowResubmission`, embedded `attachment` metadata.
12. **`Submission`** (`Submission.js`): `assignment`, `student`, embedded `file` metadata, `submittedAt`, `isLate`, `attemptNumber`, `status` (`Submitted` | `Submitted late` | `Graded`), `marksAwarded`, `feedback`, `gradedBy`, `history[]` with unique index `(assignment, student)`.
13. **`Resource`** (`Resource.js`): `title`, `description`, `category`, `subject`, `semester`, optional `section`, `uploadedBy`, storage type (`gridfs` | `cloudinary` | `external`), `fileUrl`, `fileId`, `externalUrl`, `downloadCount`.
14. **`Bookmark`** (`Bookmark.js`): Links `user` & `resource` with unique index `(user, resource)`.
15. **`Timetable`** (`Timetable.js`): `dayOfWeek` (`Monday`–`Saturday`), `periodNumber`, `startTime` & `endTime` (`HH:mm`), `isBreak`, `breakLabel`, refs to `subject`, `faculty`, `section`, `semester`, and `room`.
16. **`Event`** (`Event.js`): `title`, `description`, `category`, `venue`, `startDate`, `endDate`, `registrationDeadline`, `capacity`, `organizer`, `bannerTone`, `status`.
17. **`EventRegistration`** (`EventRegistration.js`): Links `event` & `user`, `status` (`Registered` | `Cancelled`), unique index `(event, user)`.
18. **`Announcement`** (`Announcement.js`): `title`, `body`, `scope` (`College` | `Department` | `Section`), optional `department` / `section` refs, `isImportant`, `isPinned`, `publishedAt`, `expiresAt`, `author`, `readBy[]`.
19. **`Notification`** (`Notification.js`): `recipient`, `type`, `title`, `message`, `link`, `isRead`, `readAt`, indexed on `(recipient, isRead, createdAt)`.
20. **`ActivityLog`** (`ActivityLog.js`): Audit entries recording `actor`, `actorName`, `actorRole`, `action`, `entityType`, `entityId`, and `summary`.
21. **`SystemSettings`** (`SystemSettings.js`): Singleton config (`key: 'default'`) storing `campusName`, `attendanceTargetPercent`, `campusTimezone`, `currentAcademicYear`, `currentSemesterLabel`, `allowStudentRegistration`, and `requireFacultyApproval`.
