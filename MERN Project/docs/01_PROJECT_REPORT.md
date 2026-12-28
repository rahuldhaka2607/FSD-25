# CampusPlus | FSD project report

Rahul Dhaka · B.Tech Computer Science and Engineering · ABES Engineering College

## Abstract and problem

Students often check separate channels for timetable changes, attendance and deadlines. CampusPlus brings these records together so students can see what needs attention and faculty can maintain the records behind that view. The project demonstrates a complete request from a React interface through an Express API to MongoDB.

## Objectives and requirements

| Role | Main workflow | Expected result |
| --- | --- | --- |
| Student | Check attendance, view assignments and open resources | See records for the relevant academic context |
| Faculty | Record attendance and review submissions | Changes appear in the corresponding student records |
| Administrator | Manage academic structure and accounts | Keep enrolments, subjects and teaching assignments consistent |

The interface must work on narrow screens, preserve data across reloads and provide feedback when a request fails. The server must enforce permissions independently of the navigation menu.

## Architecture and implementation

React and Vite build the browser client. Requests to `/api` pass through a Vercel rewrite to Express on Render. Node.js runs the API, which validates requests, authenticates sessions and uses Mongoose to query Atlas. The [API reference](02_API_DOCUMENTATION.md) and [system architecture](04_SYSTEM_ARCHITECTURE.md) describe the boundaries.

### Database design

Enrolment links students to academic groups. Faculty allocations associate teachers with subjects and sections. Attendance records connect individual students to class sessions. Submissions associate students with assignments and store grading information. See the [database schema](03_DATABASE_SCHEMA.md).

### Example calculation

A student attending 14 of 20 counted classes has 70% attendance. Attending four more classes brings the total to 18 of 24, exactly 75%. This example checks that the calculator increases both the numerator and denominator for future attendance.

## Interface

![Student dashboard](../screenshots/03-student-dashboard.png)

[Mobile view](../screenshots/04-student-mobile.png) · [Faculty attendance](../screenshots/11-faculty-attendance.png) · [Administrator dashboard](../screenshots/12-admin-dashboard.png)

## Testing and limitations

The [local testing report](07_TESTING_REPORT.md) records 16 server tests, five component tests and three browser flows. Production acceptance requires separate checks of the public site, API connectivity, role access and page refresh. Use fictional data for demonstrations. A sleeping backend can delay the first request.

## Conclusion and future work

The common database lets faculty and students work with the same academic records. A useful next step is to test concurrent changes to attendance and grading, then add conflict warnings where two users edit the same record.

[Installation](05_INSTALLATION_GUIDE.md) · [Demo script](10_DEMO_SCRIPT.md) · [Project home and deployment status](../README.md)
