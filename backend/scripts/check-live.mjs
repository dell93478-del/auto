// Uses the Vercel version of the API like real people would, with a real database and a test mailbox.
// Needs DATABASE_URL, ADMIN_EMAIL and ADMIN_PASSWORD, with an empty test database. NEVER use the live one.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import http from 'node:http';
import { createRequire } from 'node:module';
import { openMailbox } from '../tests/mailbox.mjs';

const host = new URL(process.env.DATABASE_URL).hostname;
if (!['127.0.0.1', 'localhost'].includes(host)) throw new Error('This check only runs against a test database on this computer.');

const box = await openMailbox();
Object.assign(process.env, box.env, { NODE_ENV: 'production', JWT_SECRET: randomBytes(32).toString('hex'), VERCEL_PROJECT_PRODUCTION_URL: 'example.test' });
const require = createRequire(import.meta.url);
const server = http.createServer(require('../src/vercel.js'));
await new Promise((done) => server.listen(0, '127.0.0.1', done));

const as = (token) => async (method, path, body, expected = 200) => {
  const res = await fetch(`http://127.0.0.1:${server.address().port}/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body)
  });
  const json = await res.json();
  assert.equal(res.status, expected, `${method} ${path}: ${JSON.stringify(json)}`);
  assert.ok(!JSON.stringify(json).includes('passwordHash'), `${path} shows a password hash`);
  return json.data;
};
const step = (name) => console.log('ok  ', name);
const mailTo = (to, pattern) => box.waitFor((m) => m.to === to && pattern.test(m.raw));
const codeIn = (mail) => /\b(\d{6})\b(?= is your)/.exec(mail.raw)?.[1] || /\r\n(\d{6})\r\n/.exec(mail.raw)?.[1];

const guest = as();
const email = 'customer@example.test';
const { business } = require('../src/config/business.js');

const cars = await guest('GET', '/cars');
assert.equal(cars.length, 12);
step('cars come from the database');

const joined = await guest('POST', '/auth/register', { name: 'Test Customer', email, phone: '+15550100200', password: 'first-password' }, 201);
assert.equal(joined.otp.email.demoCode, undefined);
await guest('POST', '/auth/register', { name: 'Test Customer', email, phone: '+15550100200', password: 'first-password' }, 409);
await guest('POST', '/auth/verify-otp', { target: email, code: codeIn(await mailTo(email, /is your/)) });
let customer = as(joined.token);
assert.equal((await customer('GET', '/auth/me')).isEmailVerified, true);
step('sign up and verify email');

const booking = { carId: cars[0].id, scheduledDate: new Date(Date.now() + 7 * 86400000).toISOString(), showroomCity: business.showrooms[0].name };
await guest('POST', '/bookings', booking, 401);
const made = await customer('POST', '/bookings', booking, 201);
await customer('POST', '/bookings', booking, 409);
const rush = { ...booking, scheduledDate: new Date(Date.now() + 8 * 86400000).toISOString() };
const tries = await Promise.allSettled([1, 2, 3, 4].map(() => customer('POST', '/bookings', rush, 201)));
assert.equal(tries.filter((t) => t.status === 'fulfilled').length, 1, 'only one of four bookings at the same moment may win');
await mailTo('owner@test.local', /New test drive/);
step('book a test drive, and the owner gets an email');

await customer('GET', '/admin/bookings', undefined, 403);
const owner = as((await guest('POST', '/auth/login', { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD })).token);
assert.ok((await owner('GET', '/admin/bookings')).some((b) => b.id === made.id));
await owner('PATCH', `/admin/bookings/${made.id}`, { status: 'CONFIRMED' });
await mailTo(email, /is.confirmed/i);
assert.equal((await customer('GET', '/bookings/my')).find((b) => b.id === made.id).status, 'CONFIRMED');
step('the owner confirms it, and the customer gets an email');

await customer('POST', '/favourites/toggle', { carId: cars[1].id }, 201);
assert.equal((await customer('GET', '/favourites')).length, 1);
await owner('PUT', `/cars/${cars[1].id}`, { price: 123456 });
assert.equal((await guest('GET', `/cars/${cars[1].slug}`)).price, 123456);
await guest('POST', '/contact', { name: 'Visitor', email: 'visitor@example.test', message: 'Hello there' }, 201);
await mailTo('owner@test.local', /Website message/);
assert.equal((await owner('GET', '/admin/messages')).length, 1);
step('saved cars, price changes and contact messages');

await guest('POST', '/auth/forgot-password', { email });
await guest('POST', '/auth/reset-password', { email, code: codeIn(await mailTo(email, /Reset your/)), password: 'second-password' });
await customer('GET', '/auth/me', undefined, 401);
await guest('POST', '/auth/login', { email, password: 'first-password' }, 401);
customer = as((await guest('POST', '/auth/login', { email, password: 'second-password' })).token);
await customer('DELETE', '/users/me', { password: 'second-password' });
await guest('POST', '/auth/login', { email, password: 'second-password' }, 401);
step('reset the password, then delete the account');

let refused = 0;
for (let i = 0; i < 12; i += 1) {
  const res = await fetch(`http://127.0.0.1:${server.address().port}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: 'guess' }) });
  if (res.status === 429) refused += 1;
}
assert.ok(refused >= 2, 'password guessing must be stopped');
step('stop password guessing');

console.log('Everything works.');
process.exit(0);
