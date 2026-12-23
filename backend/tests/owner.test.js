import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { business } from '../src/config/business';
import { missingSettings } from '../src/config/launch';
import { openMailbox } from './mailbox';

let box;
const signIn = async (email) => (await request(app).post('/api/auth/login').send({ email, password: 'Autoverse@2026' })).body.data.token;
const as = (token) => (method, path, body) => request(app)[method](`/api${path}`).set('Authorization', `Bearer ${token}`).send(body);

beforeAll(async () => {
  box = await openMailbox();
  for (const [k, v] of Object.entries(box.env)) vi.stubEnv(k, v);
});
afterAll(() => {
  vi.unstubAllEnvs();
  box.close();
});

describe('Owner', () => {
  it('is told about a booking, confirms it, and the customer hears back', async () => {
    const customer = as(await signIn('alex@autoverse.luxury'));
    const owner = as(await signIn('admin@autoverse.luxury'));
    const body = {
      carId: 'car-audi-rs-etron',
      scheduledDate: new Date(Date.now() + 86400000 * 9 + Math.floor(Math.random() * 1e7)).toISOString(),
      showroomCity: business.showrooms[0].name,
      notes: '<img src=x onerror=alert(1)>'
    };
    const made = await customer('post', '/bookings', body);
    expect(made.status, JSON.stringify(made.body)).toBe(201);
    expect(made.body.data.status).toBe('PENDING');

    const told = await box.waitFor((m) => m.to === 'owner@test.local' && /New test drive/.test(m.raw));
    expect(told.raw).toContain('&lt;img');
    await box.waitFor((m) => m.to === 'alex@autoverse.luxury' && /received your request|received_your_request/i.test(m.raw));

    // The same car can't be booked twice for one time.
    expect((await customer('post', '/bookings', body)).status).toBe(409);

    const seen = (await owner('get', '/admin/bookings')).body.data.find((b) => b.id === made.body.data.id);
    expect(seen.user.email).toBe('alex@autoverse.luxury');
    expect(JSON.stringify(seen)).not.toContain('passwordHash');

    expect((await owner('patch', `/admin/bookings/${seen.id}`, { status: 'CONFIRMED' })).body.data.status).toBe('CONFIRMED');
    await box.waitFor((m) => m.to === 'alex@autoverse.luxury' && /is confirmed|is_confirmed/i.test(m.raw));

    expect((await customer('patch', `/bookings/${seen.id}/cancel`)).status).toBe(200);
    expect((await owner('patch', `/admin/bookings/${seen.id}`, { status: 'CONFIRMED' })).status).toBe(409);
  });

  it('can change a price and nothing dangerous', async () => {
    const owner = as(await signIn('admin@autoverse.luxury'));
    const res = await owner('put', '/cars/car-cadillac-escalade', { price: 150000, id: 'hacked', brandId: 'nope' });
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    const car = (await request(app).get('/api/cars/cadillac-escalade-v-series')).body.data;
    expect([car.price, car.id]).toEqual([150000, 'car-cadillac-escalade']);
    expect((await owner('put', '/cars/car-cadillac-escalade', { price: 'free' })).status).toBe(400);
    await owner('put', '/cars/car-cadillac-escalade', { price: 154200 });
  });

  it('receives messages from the contact page, and spam is dropped', async () => {
    const message = { name: 'Priya', email: 'priya@test.local', message: `Is the 911 in stock? ${Date.now()}` };
    expect((await request(app).post('/api/contact').send(message)).status).toBe(201);
    expect((await request(app).post('/api/contact').send({ ...message, name: 'Spam Bot', website: 'http://spam' })).status).toBe(201);
    await box.waitFor((m) => m.to === 'owner@test.local' && /Website message from Priya/.test(m.raw));
    const owner = as(await signIn('admin@autoverse.luxury'));
    const list = (await owner('get', '/admin/messages')).body.data;
    expect(list.some((m) => m.message === message.message && m.name === 'Priya')).toBe(true);
    expect(list.some((m) => m.name === 'Spam Bot')).toBe(false);
    expect((await owner('patch', `/admin/messages/${list[0].id}`, { handled: true })).status).toBe(200);
  });

  it('pages are closed to customers', async () => {
    const customer = as(await signIn('alex@autoverse.luxury'));
    for (const path of ['/admin/bookings', '/admin/messages']) expect((await customer('get', path)).status).toBe(403);
    expect((await customer('put', '/cars/car-bmw-m5', { price: 1 })).status).toBe(403);
  });
});

describe('Going live', () => {
  it('is refused until everything needed is set', () => {
    expect(missingSettings({}).join()).toMatch(/USE_PRISMA.*DATABASE_URL.*CLIENT_URL.*SMTP_HOST/s);
  });
});
