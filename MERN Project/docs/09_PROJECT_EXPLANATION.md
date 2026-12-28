# CampusPlus — Project Explanation (Simple English & Hinglish)

## Simple English Summary

**CampusPlus** is a complete Smart Campus Management System built with the **MERN stack** (**MongoDB**, **Express.js**, **React.js**, and **Node.js**). It brings everyday college workflows—attendance tracking, assignment submissions and grading, study materials, weekly timetables, campus events, and official notices—into one calm, responsive workspace.

### Three User Roles
1. **Student:** Views overall and subject-wise attendance, simulates target percentages with the Attendance Target Calculator, submits assignments with file uploads, previews/downloads study resources, bookmarks notes, checks the Monday–Saturday timetable in IST, registers for campus events, and searches anything using `Ctrl+K`.
2. **Faculty:** Manages only their assigned subjects and sections—takes or edits session attendance, exports attendance CSV reports, publishes assignments, downloads and grades student submissions with feedback, uploads notes/manuals, and sends section announcements.
3. **Administrator:** Oversees the entire campus—approves pending faculty registrations, manages students/departments/sections/subjects, schedules conflict-free timetables (automatically catching faculty, room, and section overlaps), publishes events and pinned notices, reviews activity audit logs, and configures system preferences.

### Technical Highlights
- **Security:** `bcryptjs` password hashing, JWT tokens with `tokenVersion` invalidation on logout, role-based middleware, Helmet headers, rate limiting, Zod validation, and demo-account isolation.
- **Persistent Storage:** Uploaded files (assignments, submissions, study PDFs, avatars) are stored in Cloudinary or MongoDB GridFS so files remain permanently accessible even on stateless cloud servers.
- **Design:** A "Calm Academic Workspace" aesthetic using sage green (`#256D60`), warm off-white (`#F5F8F7`), Plus Jakarta Sans headings, Inter body text, and full Light/Dark/System mode support.

---

## Hinglish Explanation (For Practical Viva)

**CampusPlus** ek complete **MERN stack** (MongoDB, Express.js, React.js, Node.js) web application hai jo college ke daily academic kaam ko ek clean aur organized platform par laata hai.

### Isme Kya-Kya Hota Hai?
1. **Landing Page & Demo Access:**
   - Jab user website kholta hai, usko ek calm aur modern landing page milta hai.
   - Agar kisi evaluator ya teacher ko bina account banaye check karna ho, toh **Explore as Student**, **Explore as Faculty**, aur **Explore as Administrator** ke 1-click demo buttons diye gaye hain.
2. **Authentication & Security:**
   - Student khud register kar sakta hai aur turant login ho jaata hai.
   - Faculty jab register karta hai toh uska account `pending` status me jaata hai — jab tak Admin approve nahi karta tab tak login nahi kar sakta.
   - Koi bhi user khud ko Admin nahi bana sakta (server-side 403 block laga hai).
   - Passwords `bcryptjs` se hash hote hain, aur login par JWT token issue hota hai.
3. **Student Workspace:**
   - **Dashboard:** Time ke hisaab se greeting (*"Good morning, Rahul"*), 4 summary cards, weekly attendance chart, subject progress bars, aaj ka timetable, aur upcoming deadlines dikhte hain.
   - **Attendance Calculator:** Student apna target (default 75%) set karke dekh sakta hai ki goal reach karne ke liye kitni aur classes attend karni hongi ya kitni miss kar sakte hain.
   - **Assignments & Study Library:** Student PDF upload karke assignment submit kar sakta hai, faculty ke marks aur feedback dekh sakta hai, aur notes/PYQs ko bookmark aur download kar sakta hai.
   - **Timetable, Events & Search:** Monday–Saturday schedule IST time ke hisaab se live class highlight karta hai, events me 1-click register/cancel hota hai, aur `Ctrl+K` dabane par global search khulta hai.
4. **Faculty & Admin Workspaces:**
   - Faculty sirf apni assigned classes ki attendance mark kar sakti hai (Mark All Present + CSV export ke saath), assignments create aur grade kar sakti hai.
   - Admin naye faculty approve karta hai, departments/subjects/sections manage karta hai, aur timetable banate waqt system automatically check karta hai ki kisi faculty, room, ya section ka time clash toh nahi ho raha!
5. **Database & Deployment:**
   - Total **21 MongoDB collections** Mongoose ke through connected hain.
   - Uploaded PDFs aur profile photos **MongoDB GridFS** (ya Cloudinary) me save hote hain taaki Render par server restart hone ke baad bhi files delete na hon.
   - Frontend **Vercel** par aur Backend **Render** par host kiya gaya hai, aur database **MongoDB Atlas** par hai.
