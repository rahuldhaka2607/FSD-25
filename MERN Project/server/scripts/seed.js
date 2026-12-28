import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import '../src/models/registerModels.js';
import { User } from '../src/models/User.js';
import { Department } from '../src/models/Department.js';
import { Course } from '../src/models/Course.js';
import { Semester } from '../src/models/Semester.js';
import { Section } from '../src/models/Section.js';
import { Subject } from '../src/models/Subject.js';
import { Enrollment } from '../src/models/Enrollment.js';
import { FacultyAssignment } from '../src/models/FacultyAssignment.js';
import { AttendanceSession } from '../src/models/AttendanceSession.js';
import { AttendanceRecord } from '../src/models/AttendanceRecord.js';
import { Assignment } from '../src/models/Assignment.js';
import { Submission } from '../src/models/Submission.js';
import { Resource } from '../src/models/Resource.js';
import { Bookmark } from '../src/models/Bookmark.js';
import { Timetable } from '../src/models/Timetable.js';
import { Event } from '../src/models/Event.js';
import { EventRegistration } from '../src/models/EventRegistration.js';
import { Announcement } from '../src/models/Announcement.js';
import { Notification } from '../src/models/Notification.js';
import { ActivityLog } from '../src/models/ActivityLog.js';
import { SystemSettings } from '../src/models/SystemSettings.js';
import { saveUploadedFile } from '../src/services/storageService.js';
import { createSimplePdfBuffer } from '../src/utils/pdfHelper.js';

function daysFromToday(offsetDays, hour = 10, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setHours(hour, minute, 0, 0);
  return d;
}

function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const seedPassword = (localDefault) =>
  process.env.NODE_ENV === 'production' ? randomBytes(32).toString('hex') : localDefault;

export async function seedDatabase({ reset = false } = {}) {
  const db = mongoose.connection.db;
  if (!db) throw new Error('Database must be connected before seeding.');

  // Clean existing campusplus collections and GridFS files for idempotent reset
  const collections = await db.listCollections().toArray();
  for (const col of collections) {
    if (col.type !== 'collection' || col.name.startsWith('system.')) continue;
    const collection = db.collection(col.name);
    if (reset && process.env.NODE_ENV !== 'production') {
      await collection.deleteMany({});
    } else if (await collection.findOne({}, { projection: { _id: 1 } })) {
      throw new Error('Seeding requires an empty database.');
    }
  }

  await SystemSettings.create({
    key: 'default',
    campusName: 'ABES Engineering College — CampusPlus',
    attendanceTargetPercent: 75,
    campusTimezone: 'Asia/Kolkata',
    currentAcademicYear: '2026-27',
    currentSemesterLabel: 'Semester V',
    allowStudentRegistration: true,
    requireFacultyApproval: true,
  });

  // Departments
  const [cseDept, itDept] = await Department.create([
    {
      name: 'Computer Science and Engineering',
      code: 'CSE',
      description: 'Core computing, algorithms, systems architecture, and full-stack software engineering.',
      headName: 'Prof. Arvind Deshmukh',
    },
    {
      name: 'Information Technology',
      code: 'IT',
      description: 'Enterprise systems, networking, and applied software platforms.',
      headName: 'Dr. Kavita Iyer',
    },
  ]);

  // Courses
  const btechCse = await Course.create({
    name: 'B.Tech Computer Science and Engineering',
    code: 'BTECH-CSE',
    department: cseDept._id,
    durationSemesters: 8,
  });
  await Course.create({
    name: 'B.Tech Information Technology',
    code: 'BTECH-IT',
    department: itDept._id,
    durationSemesters: 8,
  });

  // Semesters
  const [, sem5] = await Semester.create([
    { number: 3, label: 'Semester III', academicYear: '2026-27', isCurrent: false },
    { number: 5, label: 'Semester V', academicYear: '2026-27', isCurrent: true },
    { number: 7, label: 'Semester VII', academicYear: '2026-27', isCurrent: false },
  ]);

  // Sections
  const [secA, secB] = await Section.create([
    {
      name: 'CSE-A',
      code: 'CSE-5A',
      department: cseDept._id,
      course: btechCse._id,
      semester: sem5._id,
      capacity: 60,
    },
    {
      name: 'CSE-B',
      code: 'CSE-5B',
      department: cseDept._id,
      course: btechCse._id,
      semester: sem5._id,
      capacity: 60,
    },
  ]);

  // 6 Required Demonstration Subjects
  const subjects = await Subject.create([
    {
      name: 'Advanced Data Structures',
      code: 'BCS-501',
      department: cseDept._id,
      semester: sem5._id,
      credits: 4,
      type: 'Theory',
      description: 'Balanced trees, graph algorithms, segment trees, and amortized analysis.',
    },
    {
      name: 'Operating Systems',
      code: 'BCS-502',
      department: cseDept._id,
      semester: sem5._id,
      credits: 4,
      type: 'Theory',
      description: 'Process scheduling, deadlocks, memory management, and file systems.',
    },
    {
      name: 'Full Stack Development',
      code: 'BCS-503',
      department: cseDept._id,
      semester: sem5._id,
      credits: 4,
      type: 'Lab',
      description: 'Modern React interfaces, Express REST APIs, MongoDB modeling, and cloud deployment.',
    },
    {
      name: 'Object-Oriented Programming',
      code: 'BCS-504',
      department: cseDept._id,
      semester: sem5._id,
      credits: 3,
      type: 'Theory',
      description: 'SOLID principles, design patterns, polymorphism, and modular Java/JS systems.',
    },
    {
      name: 'Database Management Systems',
      code: 'BCS-505',
      department: cseDept._id,
      semester: sem5._id,
      credits: 4,
      type: 'Theory',
      description: 'Relational algebra, normalization, indexing, ACID transactions, and NoSQL storage.',
    },
    {
      name: 'Technical Communication',
      code: 'BHM-501',
      department: cseDept._id,
      semester: sem5._id,
      credits: 2,
      type: 'Elective',
      description: 'Engineering documentation, technical presentations, and professional writing.',
    },
  ]);

  // Password hashes
  const studentPasswordHash = await User.hashPassword(seedPassword('DemoStudent@2026'));
  const facultyPasswordHash = await User.hashPassword(seedPassword('DemoFaculty@2026'));
  const demoAdminPasswordHash = await User.hashPassword(seedPassword('DemoAdmin@2026'));
  const realAdminPasswordHash = await User.hashPassword(
    process.env.ADMIN_SEED_PASSWORD || seedPassword('CampusPlusAdmin@2026')
  );

  // Provision Real System Admin (non-demo) + Restricted Demo Admin
  const realAdmin = await User.create({
    fullName: 'CampusPlus System Administrator',
    email: process.env.ADMIN_SEED_EMAIL || 'admin.system@campusplus.edu',
    passwordHash: realAdminPasswordHash,
    role: 'admin',
    status: 'active',
    isDemo: false,
    employeeId: 'ADM-001',
    department: cseDept._id,
    designation: 'Academic Systems Coordinator',
  });

  const demoAdmin = await User.create({
    fullName: 'Asha Menon (Demo Admin)',
    email: 'admin.demo@campusplus.edu',
    passwordHash: demoAdminPasswordHash,
    role: 'admin',
    status: 'active',
    isDemo: true,
    employeeId: 'ADM-DEMO',
    department: cseDept._id,
    designation: 'Demonstration Coordinator',
    bio: 'Restricted demonstration administrator workspace.',
  });

  // 5 Active Faculty Members + 1 Pending Faculty Approval
  const facultySpecs = [
    {
      fullName: 'Dr. Meera Kulkarni',
      email: 'faculty.demo@campusplus.edu',
      employeeId: 'FAC-201',
      designation: 'Associate Professor · Full Stack & DBMS',
      isDemo: true,
    },
    {
      fullName: 'Prof. Rohan Chatterjee',
      email: 'rohan.faculty@campusplus.edu',
      employeeId: 'FAC-202',
      designation: 'Assistant Professor · Algorithms',
      isDemo: false,
    },
    {
      fullName: 'Dr. Sunita Nair',
      email: 'sunita.faculty@campusplus.edu',
      employeeId: 'FAC-203',
      designation: 'Professor · Operating Systems',
      isDemo: false,
    },
    {
      fullName: 'Prof. Vikramaditya Joshi',
      email: 'vikram.faculty@campusplus.edu',
      employeeId: 'FAC-204',
      designation: 'Assistant Professor · OOP & Architecture',
      isDemo: false,
    },
    {
      fullName: 'Dr. Nidhi Bansal',
      email: 'nidhi.faculty@campusplus.edu',
      employeeId: 'FAC-205',
      designation: 'Associate Professor · Technical Communication',
      isDemo: false,
    },
  ];

  const facultyUsers = await User.create(
    facultySpecs.map((f) => ({
      ...f,
      passwordHash: facultyPasswordHash,
      role: 'faculty',
      status: 'active',
      department: cseDept._id,
    }))
  );

  await User.create({
    fullName: 'Prof. Siddharth Kapoor',
    email: 'siddharth.pending@campusplus.edu',
    passwordHash: facultyPasswordHash,
    role: 'faculty',
    status: 'pending',
    isDemo: false,
    employeeId: 'FAC-209',
    department: itDept._id,
    designation: 'Assistant Professor (Awaiting Approval)',
  });

  // 30 Fictional Students (first is Rahul Demo student in CSE-A)
  const fictionalNames = [
    'Rahul Dhaka',
    'Ananya Verma',
    'Karan Malhotra',
    'Ishita Gupta',
    'Arjun Mehta',
    'Sneha Nair',
    'Devansh Tiwari',
    'Priya Singh',
    'Rishabh Jain',
    'Tanya Kapoor',
    'Aditya Kulkarni',
    'Mehek Sharma',
    'Varun Khanna',
    'Niharika Rao',
    'Siddhant Mishra',
    'Pooja Deshmukh',
    'Harshvardhan Patel',
    'Kritika Saxena',
    'Yashwant Chauhan',
    'Ritika Bose',
    'Pranav Iyer',
    'Aarohi Joshi',
    'Nikhil Bansal',
    'Shreya Chatterjee',
    'Manav Agarwal',
    'Divya Krishnan',
    'Kunal Sengupta',
    'Aanchal Yadav',
    'Gaurav Sinha',
    'Bhavya Pandey',
  ];

  const students = await User.create(
    fictionalNames.map((name, idx) => {
      const num = String(idx + 1).padStart(3, '0');
      const isPrimaryDemo = idx === 0;
      const section = idx < 18 ? secA : secB;
      return {
        fullName: name,
        email: isPrimaryDemo ? 'student.demo@campusplus.edu' : `student.${num}@campusplus.edu`,
        passwordHash: studentPasswordHash,
        role: 'student',
        status: 'active',
        isDemo: isPrimaryDemo,
        studentId: `2025CSE${num}`,
        department: cseDept._id,
        course: btechCse._id,
        semester: sem5._id,
        section: section._id,
        bio: isPrimaryDemo
          ? 'B.Tech CSE Semester V student exploring CampusPlus smart workspace.'
          : 'B.Tech Computer Science and Engineering undergraduate.',
      };
    })
  );

  const demoStudent = students[0];
  const demoFaculty = facultyUsers[0];

  // Faculty Subject Allocations (assign demoFaculty to Full Stack Development & DBMS in both sections, plus others)
  const subjectToFaculty = [
    { subject: subjects[0], faculty: facultyUsers[1] }, // ADS -> Prof. Rohan
    { subject: subjects[1], faculty: facultyUsers[2] }, // OS -> Dr. Sunita
    { subject: subjects[2], faculty: demoFaculty },     // Full Stack -> Dr. Meera (Demo Faculty)
    { subject: subjects[3], faculty: facultyUsers[3] }, // OOP -> Prof. Vikramaditya
    { subject: subjects[4], faculty: demoFaculty },     // DBMS -> Dr. Meera (Demo Faculty)
    { subject: subjects[5], faculty: facultyUsers[4] }, // Tech Comm -> Dr. Nidhi
  ];

  const facultyAssignDocs = [];
  for (const sec of [secA, secB]) {
    for (const pair of subjectToFaculty) {
      facultyAssignDocs.push({
        faculty: pair.faculty._id,
        subject: pair.subject._id,
        section: sec._id,
        semester: sem5._id,
        department: cseDept._id,
        academicYear: '2026-27',
        isPrimary: true,
      });
    }
  }
  await FacultyAssignment.insertMany(facultyAssignDocs);

  // Enroll all 30 students into all 6 subjects of their section
  const enrollmentDocs = [];
  for (const st of students) {
    for (const sub of subjects) {
      enrollmentDocs.push({
        student: st._id,
        subject: sub._id,
        department: cseDept._id,
        semester: sem5._id,
        section: st.section,
        academicYear: '2026-27',
        status: 'enrolled',
      });
    }
  }
  await Enrollment.insertMany(enrollmentDocs);

  // Timetable (Mon–Sat for CSE-A & CSE-B, zero conflicts)
  const periodTimes = [
    { periodNumber: 1, startTime: '09:00', endTime: '09:50' },
    { periodNumber: 2, startTime: '09:55', endTime: '10:45' },
    { periodNumber: 3, startTime: '10:45', endTime: '11:00', isBreak: true, breakLabel: 'Morning Break' },
    { periodNumber: 4, startTime: '11:00', endTime: '11:50' },
    { periodNumber: 5, startTime: '11:55', endTime: '12:45' },
    { periodNumber: 6, startTime: '12:45', endTime: '13:35', isBreak: true, breakLabel: 'Lunch Break' },
    { periodNumber: 7, startTime: '13:35', endTime: '14:25' },
    { periodNumber: 8, startTime: '14:30', endTime: '15:20' },
  ];

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const timetableDocs = [];
  const roomsA = ['CS-201', 'CS-202', 'Lab-3', 'CS-204', 'CS-205', 'LH-102'];
  const roomsB = ['CS-301', 'CS-302', 'Lab-4', 'CS-304', 'CS-305', 'LH-104'];

  days.forEach((day, dIdx) => {
    const teachingSlots = day === 'Saturday' ? [0, 1, 3] : [0, 1, 3, 4, 6, 7];
    let subCursor = dIdx;

    periodTimes.forEach((pt, pIdx) => {
      if (pt.isBreak) {
        if (day !== 'Saturday' || pt.periodNumber === 3) {
          timetableDocs.push({
            dayOfWeek: day,
            periodNumber: pt.periodNumber,
            startTime: pt.startTime,
            endTime: pt.endTime,
            isBreak: true,
            breakLabel: pt.breakLabel,
            section: secA._id,
            semester: sem5._id,
            room: '',
          });
          timetableDocs.push({
            dayOfWeek: day,
            periodNumber: pt.periodNumber,
            startTime: pt.startTime,
            endTime: pt.endTime,
            isBreak: true,
            breakLabel: pt.breakLabel,
            section: secB._id,
            semester: sem5._id,
            room: '',
          });
        }
        return;
      }

      if (!teachingSlots.includes(pIdx)) return;

      const idxA = subCursor % subjects.length;
      const idxB = (subCursor + 2) % subjects.length; // Offset so faculty never conflict across A & B!
      subCursor += 1;

      const pairA = subjectToFaculty[idxA];
      const pairB = subjectToFaculty[idxB];

      timetableDocs.push({
        dayOfWeek: day,
        periodNumber: pt.periodNumber,
        startTime: pt.startTime,
        endTime: pt.endTime,
        isBreak: false,
        subject: pairA.subject._id,
        faculty: pairA.faculty._id,
        section: secA._id,
        semester: sem5._id,
        room: roomsA[idxA],
      });

      timetableDocs.push({
        dayOfWeek: day,
        periodNumber: pt.periodNumber,
        startTime: pt.startTime,
        endTime: pt.endTime,
        isBreak: false,
        subject: pairB.subject._id,
        faculty: pairB.faculty._id,
        section: secB._id,
        semester: sem5._id,
        room: roomsB[idxB],
      });
    });
  });

  await Timetable.insertMany(timetableDocs);

  // Attendance sessions & records over the last 18 weekdays relative to today
  const secAStudents = students.filter((s) => String(s.section) === String(secA._id));
  const attendanceRecordsBatch = [];
  let sessionCount = 0;

  for (let offset = -18; offset <= -1; offset += 1) {
    const dt = daysFromToday(offset);
    if (dt.getDay() === 0) continue; // skip Sunday
    const dateKey = toDateKey(dt);

    // 3 classes per day for CSE-A cycling through all 6 subjects
    for (let slot = 0; slot < 3; slot += 1) {
      const subIndex = (Math.abs(offset) + slot) % subjects.length;
      const pair = subjectToFaculty[subIndex];

      let presentCount = 0;
      let absentCount = 0;
      let leaveCount = 0;

      const session = await AttendanceSession.create({
        subject: pair.subject._id,
        section: secA._id,
        semester: sem5._id,
        faculty: pair.faculty._id,
        dateKey,
        period: slot + 1,
        topic: `${pair.subject.name} — Module ${((sessionCount % 4) + 1)} Discussion`,
        presentCount: 0,
        absentCount: 0,
        leaveCount: 0,
        totalCount: secAStudents.length,
      });

      for (let stIdx = 0; stIdx < secAStudents.length; stIdx += 1) {
        const st = secAStudents[stIdx];
        let status = 'Present';

        if (stIdx === 0) {
          // Make Operating Systems (index 1) around ~70% so target calculator gives catch-up insight,
          // and other subjects healthy (~85-92%)!
          if (subIndex === 1 && Math.abs(offset) % 3 === 0) status = 'Absent';
          else if (subIndex !== 1 && Math.abs(offset) % 9 === 0 && slot === 0) status = 'Absent';
          else if (Math.abs(offset) === 7 && slot === 2) status = 'Leave';
        } else {
          const seedVal = (stIdx * 7 + Math.abs(offset) * 3 + slot) % 11;
          if (seedVal === 0 || seedVal === 5) status = 'Absent';
          else if (seedVal === 9) status = 'Leave';
        }

        if (status === 'Present') presentCount += 1;
        else if (status === 'Absent') absentCount += 1;
        else leaveCount += 1;

        attendanceRecordsBatch.push({
          session: session._id,
          student: st._id,
          subject: pair.subject._id,
          section: secA._id,
          dateKey,
          period: slot + 1,
          status,
          markedBy: pair.faculty._id,
        });
      }

      session.presentCount = presentCount;
      session.absentCount = absentCount;
      session.leaveCount = leaveCount;
      await session.save();
      sessionCount += 1;
    }
  }

  await AttendanceRecord.insertMany(attendanceRecordsBatch);

  // Sample PDF attachment & Study Resources persisted in GridFS
  const samplePdfA = await saveUploadedFile({
    buffer: createSimplePdfBuffer('CampusPlus Lab Guide: MERN Architecture', [
      'Subject: Full Stack Development (BCS-503)',
      '1. Design RESTful endpoints with Express and Zod validation.',
      '2. Model referenced collections in MongoDB using Mongoose.',
      '3. Implement JWT session authentication and role-based middleware.',
      '4. Verify production build and health check endpoints.',
    ]),
    originalname: 'mern-lab-specification.pdf',
    mimetype: 'application/pdf',
    size: 2048,
    folder: 'assignments',
  });

  const submissionPdf1 = await saveUploadedFile({
    buffer: createSimplePdfBuffer('Student Assignment Submission — Rahul Dhaka', [
      'Roll No: 2025CSE001 | Section: CSE-A',
      'Submitted via CampusPlus Assignment Portal.',
      'Includes schema diagrams, API test results, and implementation notes.',
    ]),
    originalname: 'rahul-submission-report.pdf',
    mimetype: 'application/pdf',
    size: 1620,
    folder: 'submissions',
  });

  // 5 Assignments covering Pending, Submitted, Overdue, Submitted late, Graded
  const assignments = await Assignment.create([
    {
      title: 'REST API Design & Mongoose Schema Lab',
      instructions:
        'Design a modular Express REST API with Mongoose schemas, indexes, and Zod request validation. Submit a concise architecture PDF with endpoint examples.',
      subject: subjects[2]._id, // Full Stack
      section: secA._id,
      semester: sem5._id,
      faculty: demoFaculty._id,
      maxMarks: 25,
      dueDate: daysFromToday(4, 23, 59),
      allowResubmission: true,
      attachment: samplePdfA,
    },
    {
      title: 'Normalization & B+ Tree Indexing Worksheet',
      instructions:
        'Solve all 5 normalization exercises up to BCNF and draw the B+ tree insertion steps for order m = 4.',
      subject: subjects[4]._id, // DBMS
      section: secA._id,
      semester: sem5._id,
      faculty: demoFaculty._id,
      maxMarks: 20,
      dueDate: daysFromToday(7, 23, 59),
      allowResubmission: true,
    },
    {
      title: 'CPU Scheduling & Deadlock Case Study',
      instructions:
        'Compare Round Robin, SJF, and Priority Scheduling using Gantt charts and waiting-time analysis.',
      subject: subjects[1]._id, // OS
      section: secA._id,
      semester: sem5._id,
      faculty: facultyUsers[2]._id,
      maxMarks: 20,
      dueDate: daysFromToday(-2, 23, 59), // Overdue for unsubmitted
      allowResubmission: true,
    },
    {
      title: 'AVL & Red-Black Tree Implementation Report',
      instructions:
        'Document rotation cases and time complexity benchmarks across 10,000 random insertions.',
      subject: subjects[0]._id, // ADS
      section: secA._id,
      semester: sem5._id,
      faculty: facultyUsers[1]._id,
      maxMarks: 25,
      dueDate: daysFromToday(2, 23, 59),
      allowResubmission: true,
    },
    {
      title: 'ER Modeling & SQL Query Portfolio',
      instructions:
        'Submit an ER diagram for a university library system along with 10 complex join and aggregation queries.',
      subject: subjects[4]._id, // DBMS
      section: secA._id,
      semester: sem5._id,
      faculty: demoFaculty._id,
      maxMarks: 20,
      dueDate: daysFromToday(-5, 23, 59),
      allowResubmission: false,
    },
  ]);

  // Submissions for Rahul (Graded, Submitted, Submitted late) + classmates so Faculty has grading queue!
  await Submission.create([
    {
      assignment: assignments[4]._id, // Graded
      student: demoStudent._id,
      file: submissionPdf1,
      notes: 'Completed ER diagram and all 10 SQL aggregation queries.',
      submittedAt: daysFromToday(-6, 18, 15),
      isLate: false,
      status: 'Graded',
      marksAwarded: 19,
      feedback: 'Clear normalization and well-indexed join queries. Strong submission.',
      gradedBy: demoFaculty._id,
      gradedAt: daysFromToday(-4, 14, 0),
    },
    {
      assignment: assignments[3]._id, // Submitted (awaiting grade)
      student: demoStudent._id,
      file: submissionPdf1,
      notes: 'Included rotation diagrams and benchmark table.',
      submittedAt: daysFromToday(-1, 16, 40),
      isLate: false,
      status: 'Submitted',
    },
    {
      assignment: assignments[0]._id, // Classmate submissions for Demo Faculty grading queue!
      student: students[1]._id,
      file: submissionPdf1,
      notes: 'Submitted Express API documentation and schema file.',
      submittedAt: daysFromToday(-1, 11, 20),
      isLate: false,
      status: 'Submitted',
    },
    {
      assignment: assignments[0]._id,
      student: students[2]._id,
      file: submissionPdf1,
      notes: 'Completed REST endpoints and middleware notes.',
      submittedAt: daysFromToday(0, 9, 10),
      isLate: false,
      status: 'Submitted',
    },
  ]);

  // Study Resources (with real downloadable PDFs in GridFS)
  const resourceSpecs = [
    {
      title: 'MERN Stack Architecture & JWT Security Notes',
      description: 'Unit 1–3 lecture notes covering Express middleware, MongoDB indexing, and JWT flows.',
      category: 'Notes',
      subject: subjects[2],
      faculty: demoFaculty,
      lines: [
        'Full Stack Development (BCS-503) — Lecture Notes',
        'Topic: Express REST APIs, Middleware Chains, and MongoDB Atlas',
        'Prepared by Dr. Meera Kulkarni · ABES Engineering College',
      ],
    },
    {
      title: 'DBMS Practical Manual — SQL & Aggregation Pipelines',
      description: 'Complete lab manual with 12 guided PostgreSQL/MongoDB exercises.',
      category: 'Practical Manual',
      subject: subjects[4],
      faculty: demoFaculty,
      lines: [
        'Database Management Systems Lab Manual',
        'Experiments 1–12: Joins, Views, Triggers, and Aggregation Pipelines.',
      ],
    },
    {
      title: 'Operating Systems Previous Year Question Paper (2025)',
      description: 'University end-semester question paper with marking scheme.',
      category: 'Previous Year Paper',
      subject: subjects[1],
      faculty: facultyUsers[2],
      lines: [
        'End Semester Examination — Operating Systems (BCS-502)',
        'Section A, B, and C Questions · Duration: 3 Hours · Max Marks: 70',
      ],
    },
    {
      title: 'Graph Algorithms & Shortest Paths Deck',
      description: 'Presentation slides on Dijkstra, Bellman-Ford, and topological sorting.',
      category: 'Presentation',
      subject: subjects[0],
      faculty: facultyUsers[1],
      lines: [
        'Advanced Data Structures (BCS-501)',
        'Shortest Path Algorithms and Complexity Comparison.',
      ],
    },
    {
      title: 'SOLID Design Patterns Reference Guide',
      description: 'Concise study notes on Strategy, Observer, Factory, and Adapter patterns.',
      category: 'Notes',
      subject: subjects[3],
      faculty: facultyUsers[3],
      lines: [
        'Object-Oriented Programming (BCS-504)',
        'Creational, Structural, and Behavioral Design Patterns.',
      ],
    },
  ];

  const createdResources = [];
  for (const spec of resourceSpecs) {
    const saved = await saveUploadedFile({
      buffer: createSimplePdfBuffer(spec.title, spec.lines),
      originalname: `${spec.subject.code.toLowerCase()}-${spec.category.toLowerCase().replace(/\s+/g, '-')}.pdf`,
      mimetype: 'application/pdf',
      size: 2400,
      folder: 'resources',
    });

    const doc = await Resource.create({
      title: spec.title,
      description: spec.description,
      category: spec.category,
      subject: spec.subject._id,
      semester: sem5._id,
      section: null,
      uploadedBy: spec.faculty._id,
      storage: saved.storage,
      filename: saved.filename,
      fileType: 'PDF',
      mimeType: saved.mimeType,
      fileSize: saved.size,
      fileUrl: saved.url,
      fileId: saved.fileId,
      downloadCount: 14,
    });
    createdResources.push(doc);
  }

  await Resource.create({
    title: 'MDN Web Docs — HTTP & Fetch API Reference',
    description: 'Official developer reference for status codes, headers, and CORS.',
    category: 'Reference Link',
    subject: subjects[2]._id,
    semester: sem5._id,
    section: null,
    uploadedBy: demoFaculty._id,
    storage: 'external',
    fileType: 'LINK',
    externalUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTTP',
    downloadCount: 28,
  });

  // Bookmarks for Rahul
  await Bookmark.create([
    { user: demoStudent._id, resource: createdResources[0]._id },
    { user: demoStudent._id, resource: createdResources[1]._id },
  ]);

  // Campus Events (Upcoming + Completed across required categories)
  const events = await Event.create([
    {
      title: 'ABES HackNova 24-Hour Campus Hackathon',
      description:
        'Build practical software solutions around smart campus life, sustainability, and accessibility with mentors from alumni engineering teams.',
      category: 'Hackathon',
      venue: 'Innovation Centre, Block C',
      startDate: daysFromToday(6, 9, 30),
      endDate: daysFromToday(7, 15, 0),
      registrationDeadline: daysFromToday(5, 20, 0),
      capacity: 120,
      organizer: 'ACM Student Chapter · CSE',
      bannerTone: 'sage',
      status: 'Upcoming',
      createdBy: realAdmin._id,
    },
    {
      title: 'Autumn Algorithmic Coding Contest',
      description:
        'Individual 2.5-hour competitive programming contest testing data structures, dynamic programming, and graph theory.',
      category: 'Coding Competition',
      venue: 'Central Computing Lab 1 & 2',
      startDate: daysFromToday(10, 14, 0),
      endDate: daysFromToday(10, 16, 30),
      registrationDeadline: daysFromToday(9, 18, 0),
      capacity: 90,
      organizer: 'CodeCraft Society',
      bannerTone: 'blue',
      status: 'Upcoming',
      createdBy: realAdmin._id,
    },
    {
      title: 'Full-Stack Deployment & Cloud Workshop',
      description:
        'Hands-on session covering MongoDB Atlas, Render API hosting, Vercel SPA deployments, and production security headers.',
      category: 'Technical Workshop',
      venue: 'Seminar Hall 2, Aryabhatta Block',
      startDate: daysFromToday(3, 11, 0),
      endDate: daysFromToday(3, 13, 30),
      registrationDeadline: daysFromToday(2, 21, 0),
      capacity: 80,
      organizer: 'Department of CSE',
      bannerTone: 'lavender',
      status: 'Upcoming',
      createdBy: demoAdmin._id,
    },
    {
      title: 'Campus Through the Lens — Photography Walk',
      description:
        'Golden-hour campus architecture and storytelling photography competition open to all departments.',
      category: 'Photography',
      venue: 'Main Amphitheatre Lawn',
      startDate: daysFromToday(14, 16, 0),
      endDate: daysFromToday(14, 18, 30),
      registrationDeadline: daysFromToday(13, 18, 0),
      capacity: 50,
      organizer: 'Frames Photography Club',
      bannerTone: 'peach',
      status: 'Upcoming',
      createdBy: demoAdmin._id,
    },
    {
      title: 'Inter-Department Rapid Chess Open',
      description:
        'Swiss-system rapid chess tournament (10+5 time control) with five rounds across the afternoon.',
      category: 'Chess Tournament',
      venue: 'Student Activity Centre',
      startDate: daysFromToday(18, 10, 0),
      endDate: daysFromToday(18, 16, 0),
      registrationDeadline: daysFromToday(16, 20, 0),
      capacity: 64,
      organizer: 'Campus Sports Council',
      bannerTone: 'amber',
      status: 'Upcoming',
      createdBy: realAdmin._id,
    },
    {
      title: 'AI Systems & Responsible Engineering Seminar',
      description:
        'Department colloquium exploring reliable software verification and human-centered academic tools.',
      category: 'Seminar',
      venue: 'Auditorium B',
      startDate: daysFromToday(-8, 11, 0),
      endDate: daysFromToday(-8, 13, 0),
      registrationDeadline: daysFromToday(-9, 18, 0),
      capacity: 150,
      organizer: 'Department of CSE',
      bannerTone: 'blue',
      status: 'Completed',
      createdBy: realAdmin._id,
    },
  ]);

  await EventRegistration.create([
    { event: events[0]._id, user: demoStudent._id, status: 'Registered' },
    { event: events[0]._id, user: students[1]._id, status: 'Registered' },
    { event: events[1]._id, user: students[2]._id, status: 'Registered' },
    { event: events[2]._id, user: demoStudent._id, status: 'Registered' },
    { event: events[5]._id, user: demoStudent._id, status: 'Registered' },
  ]);

  // Announcements
  await Announcement.create([
    {
      title: 'Mid-Semester Practical Examination Schedule Published',
      body: 'Mid-semester lab assessments for Semester V begin in two weeks. Students should ensure lab records and assignment submissions are uploaded in CampusPlus ahead of their lab slot.',
      scope: 'College',
      isImportant: true,
      isPinned: true,
      publishedAt: daysFromToday(-2, 9, 30),
      expiresAt: daysFromToday(20, 23, 59),
      author: realAdmin._id,
      readBy: [],
    },
    {
      title: 'Department of CSE Project Review Guidelines',
      body: 'All Semester V teams must finalize their project repositories and architecture notes before Friday.',
      scope: 'Department',
      department: cseDept._id,
      isImportant: false,
      isPinned: true,
      publishedAt: daysFromToday(-1, 14, 0),
      expiresAt: daysFromToday(15, 23, 59),
      author: demoFaculty._id,
      readBy: [],
    },
    {
      title: 'CSE-A Full Stack Lab Moved to Lab-3',
      body: 'For this week, Full Stack Development practical sessions for Section CSE-A will take place in Lab-3 with updated workstation builds.',
      scope: 'Section',
      section: secA._id,
      isImportant: false,
      isPinned: false,
      publishedAt: daysFromToday(0, 8, 45),
      expiresAt: daysFromToday(7, 23, 59),
      author: demoFaculty._id,
      readBy: [],
    },
  ]);

  // Notifications for demo student & demo faculty
  await Notification.create([
    {
      recipient: demoStudent._id,
      type: 'assignment',
      title: 'New assignment: REST API Design & Mongoose Schema Lab',
      message: 'Full Stack Development · Due in 4 days · Max marks: 25',
      link: '/assignments',
      isRead: false,
    },
    {
      recipient: demoStudent._id,
      type: 'grade',
      title: 'Assignment graded: ER Modeling & SQL Query Portfolio',
      message: 'Dr. Meera Kulkarni awarded 19/20 with feedback.',
      link: '/assignments',
      isRead: false,
    },
    {
      recipient: demoStudent._id,
      type: 'announcement',
      title: 'Important notice: Mid-Semester Practical Examination Schedule Published',
      message: 'Review upcoming lab assessment dates and submission expectations.',
      link: '/announcements',
      isRead: true,
      readAt: daysFromToday(-1, 12, 0),
    },
    {
      recipient: demoFaculty._id,
      type: 'assignment',
      title: '2 new submissions awaiting evaluation',
      message: 'Students in CSE-A submitted work for REST API Design & Mongoose Schema Lab.',
      link: '/faculty/assignments',
      isRead: false,
    },
  ]);

  // Initial Activity Logs
  await ActivityLog.create([
    {
      actor: realAdmin._id,
      actorName: realAdmin.fullName,
      actorRole: 'admin',
      action: 'system.seeded',
      entityType: 'SystemSettings',
      summary: 'Initialized CampusPlus academic structure, 30 students, 5 faculty, and 6 subjects.',
    },
    {
      actor: demoFaculty._id,
      actorName: demoFaculty.fullName,
      actorRole: 'faculty',
      action: 'assignment.graded',
      entityType: 'Submission',
      summary: 'Graded ER Modeling & SQL Query Portfolio submissions for CSE-A.',
    },
  ]);

  return {
    studentsCount: students.length,
    facultyCount: facultyUsers.length,
    subjectsCount: subjects.length,
    sessionsCount: sessionCount,
    eventsCount: events.length,
  };
}

export async function seedIfEmpty() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    return { skipped: true, existingUsers };
  }
  const summary = await seedDatabase();
  return { skipped: false, ...summary };
}

const isDirectExecution =
  process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('/scripts/seed.js');

if (isDirectExecution) {
  const ifEmpty = process.argv.includes('--if-empty');
  connectDatabase()
    .then(async () => {
      const summary = ifEmpty ? await seedIfEmpty() : await seedDatabase({ reset: true });
      console.log('CampusPlus seed completed:', summary);
      await disconnectDatabase();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('Seed failed:', err);
      await disconnectDatabase();
      process.exit(1);
    });
}
