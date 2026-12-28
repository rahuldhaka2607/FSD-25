import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { User } from '../src/models/User.js';
import { clearTestDatabase, startTestDatabase, stopTestDatabase } from './setup.js';

describe('Authentication & Authorization API', () => {
  beforeAll(async () => {
    await startTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  afterAll(async () => {
    await stopTestDatabase();
  });

  it('registers a student, returns JWT, and persists user to MongoDB', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'Ananya Verma',
      email: 'ananya@campusplus.edu',
      password: 'Password@2026',
      role: 'student',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.role).toBe('student');
    expect(res.body.data.user.passwordHash).toBeUndefined();

    const saved = await User.findOne({ email: 'ananya@campusplus.edu' });
    expect(saved).not.toBeNull();
  });

  it('prevents self-granting administrator privileges on registration', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'Mallory Admin',
      email: 'mallory@campusplus.edu',
      password: 'Password@2026',
      role: 'admin',
    });

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.body.success).toBe(false);
  });

  it('requires administrator approval for newly registered faculty accounts', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      fullName: 'Dr. Kavita Rao',
      email: 'kavita@campusplus.edu',
      password: 'Password@2026',
      role: 'faculty',
    });

    expect(reg.status).toBe(201);
    expect(reg.body.pendingApproval).toBe(true);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'kavita@campusplus.edu',
      password: 'Password@2026',
    });
    expect(loginRes.status).toBe(403);
  });

  it('handles valid login, invalid login, protected routes, and logout token invalidation', async () => {
    await request(app).post('/api/auth/register').send({
      fullName: 'Student One',
      email: 'student1@campusplus.edu',
      password: 'Password@2026',
      role: 'student',
    });

    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'student1@campusplus.edu',
      password: 'WrongPassword',
    });
    expect(badLogin.status).toBe(401);

    const goodLogin = await request(app).post('/api/auth/login').send({
      email: 'student1@campusplus.edu',
      password: 'Password@2026',
    });
    expect(goodLogin.status).toBe(200);
    const token = goodLogin.body.data.token;

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('student1@campusplus.edu');

    // Unauthorized role check (student hitting admin endpoint)
    const adminRes = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${token}`);
    expect(adminRes.status).toBe(403);

    // Logout increments tokenVersion, invalidating old JWT
    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${token}`);
    expect(logoutRes.status).toBe(200);

    const staleMe = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(staleMe.status).toBe(401);
  });

  it('supports forgot password and password reset end-to-end', async () => {
    await request(app).post('/api/auth/register').send({
      fullName: 'Reset Student',
      email: 'reset@campusplus.edu',
      password: 'OldPassword@2026',
      role: 'student',
    });

    const forgot = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'reset@campusplus.edu' });
    expect(forgot.status).toBe(200);
    expect(forgot.body.previewResetToken).toBeTruthy();

    const reset = await request(app).post('/api/auth/reset-password').send({
      token: forgot.body.previewResetToken,
      password: 'NewPassword@2026',
    });
    expect(reset.status).toBe(200);

    const newLogin = await request(app).post('/api/auth/login').send({
      email: 'reset@campusplus.edu',
      password: 'NewPassword@2026',
    });
    expect(newLogin.status).toBe(200);
  });

  it('blocks demo administrators from modifying non-demo production accounts', async () => {
    const pw = await User.hashPassword('Password@2026');
    const demoAdmin = await User.create({
      fullName: 'Demo Admin',
      email: 'admin.demo@campusplus.edu',
      passwordHash: pw,
      role: 'admin',
      status: 'active',
      isDemo: true,
    });
    const realStudent = await User.create({
      fullName: 'Real Student',
      email: 'real.student@campusplus.edu',
      passwordHash: pw,
      role: 'student',
      status: 'active',
      isDemo: false,
    });

    const loginRes = await request(app).post('/api/auth/demo').send({ role: 'admin' });
    expect(loginRes.status).toBe(200);
    const token = loginRes.body.data.token;

    const blocked = await request(app)
      .patch(`/api/admin/users/${realStudent._id}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'deactivated' });
    expect(blocked.status).toBe(403);
    expect(demoAdmin.isDemo).toBe(true);
  });
});
