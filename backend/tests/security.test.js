import { describe, it, expect, afterEach, vi } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../src/app';
import { business } from '../src/config/business';
import { openMailbox } from './mailbox';
import { getJwtSecret } from '../src/config/security';
import { createSeedUsers } from '../prisma/seed';

const DEMO = { email: 'alex@autoverse.luxury', password: 'Autoverse@2026' };
const signIn = async () => (await request(app).post('/api/auth/login').send(DEMO)).body.data.token;
const inDays = (n) => new Date(Date.now() + n * 86400000).toISOString();
const booking = (extra = {}) => ({
  carId: 'car-bmw-m5',
  scheduledDate: inDays(3),
  showroomCity: business.showrooms[0].name,
  ...extra
});
const book = (token, body) => request(app).post('/api/bookings').set('Authorization', `Bearer ${token}`).send(body);

afterEach(() => vi.unstubAllEnvs());

describe('Bookings', () => {
  it('always belong to the signed-in user, whatever the request says', async () => {
    const res = await book(await signIn(), booking({ userId: 'user-admin-1', status: 'COMPLETED', totalAmount: 1 }));
    expect(res.status).toBe(201);
    expect(res.body.data.userId).toBe('user-demo-1');
    expect(res.body.data.status).toBe('PENDING');
    expect(res.body.data.totalAmount).toBe(0);
  });

  it('reject past, far-future and malformed input', async () => {
    const token = await signIn();
    for (const bad of [
      { scheduledDate: '2001-01-01T10:00:00Z' },
      { scheduledDate: inDays(800) },
      { scheduledDate: 'soon' },
      { selectedColor: 'javascript:alert(1)' },
      { notes: 'x'.repeat(2001) },
      { carId: { not: '' } }
    ]) {
      expect((await book(token, booking(bad))).status, JSON.stringify(bad).slice(0, 60)).toBe(400);
    }
  });

  it('cannot be cancelled by another user', async () => {
    const mine = await book(await signIn(), booking());
    const other = await request(app).post('/api/auth/register').send({
      name: 'Other Person', email: `other${Date.now()}@example.com`, phone: `+1556${String(Date.now()).slice(-7)}`, password: 'Password123!'
    });
    const res = await request(app)
      .patch(`/api/bookings/${mine.body.data.id}/cancel`)
      .set('Authorization', `Bearer ${other.body.data.token}`);
    expect(res.status).toBe(403);
  });
});

describe('Verification codes', () => {
  it('cannot be requested while signed out', async () => {
    const res = await request(app).post('/api/auth/send-otp').send({ channel: 'EMAIL', target: 'victim@example.com' });
    expect(res.status).toBe(401);
  });

  it('only go to your own contact details', async () => {
    const res = await request(app)
      .post('/api/auth/send-otp')
      .set('Authorization', `Bearer ${await signIn()}`)
      .send({ channel: 'EMAIL', target: 'victim@example.com' });
    expect(res.status).toBe(200);
    expect(res.body.data.target).toBe(DEMO.email);
  });

  it('are never returned outside development, even if NODE_ENV is missing', async () => {
    const token = await signIn();
    const box = await openMailbox();
    for (const [k, v] of Object.entries(box.env)) vi.stubEnv(k, v);
    vi.stubEnv('JWT_SECRET', getJwtSecret());
    for (const env of ['production', '']) {
      vi.stubEnv('NODE_ENV', env);
      const res = await request(app).post('/api/auth/send-otp').set('Authorization', `Bearer ${token}`).send({ channel: 'EMAIL' });
      expect(res.status).toBe(200);
      expect(res.body.data.demoCode).toBeUndefined();
    }
    expect(box.mails.length).toBe(2);
    box.close();
    // With no mail server set up, a live site says so instead of pretending.
    vi.stubEnv('SMTP_HOST', '');
    expect((await request(app).post('/api/auth/send-otp').set('Authorization', `Bearer ${token}`)).status).toBe(503);
  });
});

describe('Secrets and accounts', () => {
  it('reject tokens signed with the old built-in secret', async () => {
    const forged = jwt.sign({ id: 'user-admin-1', role: 'ADMIN' }, 'autoverse_super_secret_jwt_key');
    const res = await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${forged}`);
    expect(res.status).toBe(401);
  });

  it('refuse a missing, short or placeholder secret in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    for (const s of ['', 'short', 'replace_with_a_strong_random_secret']) {
      vi.stubEnv('JWT_SECRET', s);
      expect(() => getJwtSecret()).toThrow(/JWT_SECRET/);
    }
  });

  it('do not create the admin with the public password in production', async () => {
    const bcrypt = (await import('bcryptjs')).default;
    vi.stubEnv('NODE_ENV', 'production');
    await expect(createSeedUsers()).rejects.toThrow(/ADMIN_EMAIL/);
    vi.stubEnv('ADMIN_EMAIL', 'Owner@Test.local');
    vi.stubEnv('ADMIN_PASSWORD', 'a-long-password-1');
    const users = await createSeedUsers();
    expect(users.map((u) => [u.email, u.role])).toEqual([['owner@test.local', 'ADMIN']]);
    expect(await bcrypt.compare(DEMO.password, users[0].passwordHash)).toBe(false);
  });

  it('never include password hashes', async () => {
    const token = await signIn();
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    const saved = await request(app).put('/api/users/profile').set('Authorization', `Bearer ${token}`).send({ city: 'Austin, US' });
    expect(saved.status).toBe(200);
    expect(JSON.stringify([me.body, saved.body])).not.toContain('passwordHash');
  });
});

// Keep last: this uses up the sign-in allowance for this test file.
describe('Sign-in', () => {
  it('blocks repeated wrong passwords', async () => {
    const statuses = [];
    for (let i = 0; i < 12; i += 1) {
      statuses.push((await request(app).post('/api/auth/login').send({ ...DEMO, password: 'wrong' })).status);
    }
    expect(statuses.slice(0, 10).every((s) => s === 401)).toBe(true);
    expect(statuses.slice(10)).toEqual([429, 429]);
  });
});
