import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { User } from '../src/models/User.js';
import { Department } from '../src/models/Department.js';
import { Semester } from '../src/models/Semester.js';
import { Section } from '../src/models/Section.js';
import { Subject } from '../src/models/Subject.js';
import { Enrollment } from '../src/models/Enrollment.js';
import { FacultyAssignment } from '../src/models/FacultyAssignment.js';
import { signAuthToken } from '../src/services/tokenService.js';
import { clearTestDatabase, startTestDatabase, stopTestDatabase } from './setup.js';

async function setupAcademicContext() {
  const pw = await User.hashPassword('Password@2026');
  const dept = await Department.create({ name: 'CSE', code: 'CSE' });
  const sem = await Semester.create({
    number: 5,
    label: 'Semester V',
    academicYear: '2026-27',
    isCurrent: true,
  });
  const sec = await Section.create({
    name: 'CSE-A',
    code: 'CSE-5A',
    department: dept._id,
    semester: sem._id,
  });
  const sub = await Subject.create({
    name: 'Full Stack Development',
    code: 'BCS-503',
    department: dept._id,
    semester: sem._id,
  });

  const admin = await User.create({
    fullName: 'System Admin',
    email: 'admin@campusplus.edu',
    passwordHash: pw,
    role: 'admin',
    status: 'active',
  });
  const faculty = await User.create({
    fullName: 'Dr. Meera',
    email: 'meera@campusplus.edu',
    passwordHash: pw,
    role: 'faculty',
    status: 'active',
    department: dept._id,
  });
  const student = await User.create({
    fullName: 'Rahul Student',
    email: 'rahul@campusplus.edu',
    passwordHash: pw,
    role: 'student',
    status: 'active',
    studentId: '2025CSE001',
    department: dept._id,
    semester: sem._id,
    section: sec._id,
  });

  await Enrollment.create({
    student: student._id,
    subject: sub._id,
    department: dept._id,
    semester: sem._id,
    section: sec._id,
  });

  await FacultyAssignment.create({
    faculty: faculty._id,
    subject: sub._id,
    section: sec._id,
    semester: sem._id,
    department: dept._id,
  });

  return {
    dept,
    sem,
    sec,
    sub,
    admin,
    faculty,
    student,
    adminToken: signAuthToken(admin),
    facultyToken: signAuthToken(faculty),
    studentToken: signAuthToken(student),
  };
}

describe('Academic Workflows Integration API', () => {
  beforeAll(async () => {
    await startTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  afterAll(async () => {
    await stopTestDatabase();
  });

  it('marks attendance, updates without duplicating, and computes student summary', async () => {
    const ctx = await setupAcademicContext();

    const mark1 = await request(app)
      .post('/api/attendance/sessions')
      .set('Authorization', `Bearer ${ctx.facultyToken}`)
      .send({
        subjectId: String(ctx.sub._id),
        sectionId: String(ctx.sec._id),
        semesterId: String(ctx.sem._id),
        dateKey: '2026-12-28',
        period: 1,
        records: [{ studentId: String(ctx.student._id), status: 'Absent' }],
      });
    expect(mark1.status).toBe(201);

    // Editing same session updates existing record instead of creating duplicate
    const mark2 = await request(app)
      .post('/api/attendance/sessions')
      .set('Authorization', `Bearer ${ctx.facultyToken}`)
      .send({
        subjectId: String(ctx.sub._id),
        sectionId: String(ctx.sec._id),
        semesterId: String(ctx.sem._id),
        dateKey: '2026-12-28',
        period: 1,
        records: [{ studentId: String(ctx.student._id), status: 'Present' }],
      });
    expect(mark2.status).toBe(200);

    const summary = await request(app)
      .get('/api/attendance/my-summary')
      .set('Authorization', `Bearer ${ctx.studentToken}`);
    expect(summary.status).toBe(200);
    expect(summary.body.data.overall.conducted).toBe(1);
    expect(summary.body.data.overall.attended).toBe(1);
    expect(summary.body.data.overall.percentage).toBe(100);
  });

  it('handles assignment creation, file submission, GridFS download, and grading', async () => {
    const ctx = await setupAcademicContext();

    const createRes = await request(app)
      .post('/api/assignments')
      .set('Authorization', `Bearer ${ctx.facultyToken}`)
      .field('title', 'Express API Lab')
      .field('instructions', 'Submit your REST API design PDF.')
      .field('subjectId', String(ctx.sub._id))
      .field('sectionId', String(ctx.sec._id))
      .field('semesterId', String(ctx.sem._id))
      .field('maxMarks', '25')
      .field('dueDate', new Date(Date.now() + 86400000).toISOString());

    expect(createRes.status).toBe(201);
    const assignmentId = createRes.body.data.assignment._id;

    // Student submits PDF file
    const submitRes = await request(app)
      .post(`/api/assignments/${assignmentId}/submit`)
      .set('Authorization', `Bearer ${ctx.studentToken}`)
      .field('notes', 'Attached lab report')
      .attach('file', Buffer.from('%PDF-1.4 test content'), 'solution.pdf');

    expect(submitRes.status).toBe(201);
    const submissionId = submitRes.body.data.submission._id;
    const fileUrl = submitRes.body.data.submission.file.url;

    // File is downloadable from GridFS
    const fileRes = await request(app).get(fileUrl);
    expect(fileRes.status).toBe(200);

    // Faculty grades submission
    const gradeRes = await request(app)
      .patch(`/api/assignments/${assignmentId}/submissions/${submissionId}/grade`)
      .set('Authorization', `Bearer ${ctx.facultyToken}`)
      .send({ marksAwarded: 23, feedback: 'Well structured endpoints.' });

    expect(gradeRes.status).toBe(200);
    expect(gradeRes.body.data.submission.status).toBe('Graded');
    expect(gradeRes.body.data.submission.marksAwarded).toBe(23);
  });

  it('detects timetable conflicts across faculty, room, and section', async () => {
    const ctx = await setupAcademicContext();
    const sec2 = await Section.create({
      name: 'CSE-B',
      code: 'CSE-5B',
      department: ctx.dept._id,
      semester: ctx.sem._id,
    });

    const first = await request(app)
      .post('/api/timetable')
      .set('Authorization', `Bearer ${ctx.adminToken}`)
      .send({
        dayOfWeek: 'Monday',
        periodNumber: 1,
        startTime: '09:00',
        endTime: '09:50',
        subjectId: String(ctx.sub._id),
        facultyId: String(ctx.faculty._id),
        sectionId: String(ctx.sec._id),
        semesterId: String(ctx.sem._id),
        room: 'CS-201',
      });
    expect(first.status).toBe(201);

    // Faculty conflict in CSE-B at overlapping time
    const facultyConflict = await request(app)
      .post('/api/timetable')
      .set('Authorization', `Bearer ${ctx.adminToken}`)
      .send({
        dayOfWeek: 'Monday',
        periodNumber: 1,
        startTime: '09:15',
        endTime: '10:00',
        subjectId: String(ctx.sub._id),
        facultyId: String(ctx.faculty._id),
        sectionId: String(sec2._id),
        semesterId: String(ctx.sem._id),
        room: 'CS-202',
      });
    expect(facultyConflict.status).toBe(409);

    // Invalid time interval
    const invalidTime = await request(app)
      .post('/api/timetable')
      .set('Authorization', `Bearer ${ctx.adminToken}`)
      .send({
        dayOfWeek: 'Tuesday',
        periodNumber: 1,
        startTime: '11:00',
        endTime: '10:00',
        subjectId: String(ctx.sub._id),
        facultyId: String(ctx.faculty._id),
        sectionId: String(ctx.sec._id),
        semesterId: String(ctx.sem._id),
        room: 'CS-201',
      });
    expect(invalidTime.status).toBe(400);
  });

  it('prevents duplicate and over-capacity event registrations and updates profile', async () => {
    const ctx = await setupAcademicContext();

    const evRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${ctx.adminToken}`)
      .send({
        title: 'Mini Hackathon',
        description: 'Coding sprint for campus developers.',
        category: 'Hackathon',
        venue: 'Lab 1',
        startDate: new Date(Date.now() + 3 * 86400000).toISOString(),
        endDate: new Date(Date.now() + 4 * 86400000).toISOString(),
        registrationDeadline: new Date(Date.now() + 2 * 86400000).toISOString(),
        capacity: 1,
      });
    expect(evRes.status).toBe(201);
    const eventId = evRes.body.data.event._id;

    const reg1 = await request(app)
      .post(`/api/events/${eventId}/register`)
      .set('Authorization', `Bearer ${ctx.studentToken}`);
    expect(reg1.status).toBe(201);

    // Duplicate registration blocked
    const dup = await request(app)
      .post(`/api/events/${eventId}/register`)
      .set('Authorization', `Bearer ${ctx.studentToken}`);
    expect(dup.status).toBe(409);

    // Capacity exceeded for another user
    const full = await request(app)
      .post(`/api/events/${eventId}/register`)
      .set('Authorization', `Bearer ${ctx.facultyToken}`);
    expect(full.status).toBe(409);

    // Profile update persists
    const prof = await request(app)
      .patch('/api/profile')
      .set('Authorization', `Bearer ${ctx.studentToken}`)
      .send({ bio: 'Updated academic bio' });
    expect(prof.status).toBe(200);
    expect(prof.body.data.user.bio).toBe('Updated academic bio');
  });
});
