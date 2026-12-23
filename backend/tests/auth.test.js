import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';

const post = (path, body) => request(app).post(`/api/auth${path}`).send(body);
const me = (token) => request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);

describe('Accounts', () => {
  const email = `driver.${Date.now()}@autoverse.luxury`;
  const phone = `+1555${String(Date.now()).slice(-7)}`;
  let token;

  it('register, verify the email with a code, and sign in', async () => {
    const res = await post('/register', { name: 'Marcus Sterling', email, phone, password: 'Password123!', role: 'ADMIN' });
    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe('USER');
    const code = res.body.data.otp.email.demoCode;
    expect(code).toHaveLength(6);

    const wrong = code === '111111' ? '222222' : '111111';
    expect((await post('/verify-otp', { target: email, code: wrong })).status).toBe(400);
    expect((await post('/verify-otp', { target: email, code })).status).toBe(200);
    expect((await post('/verify-otp', { target: email, code })).status).toBe(400); // works once

    const login = await post('/login', { email: email.toUpperCase(), password: 'Password123!' });
    expect(login.status).toBe(200);
    expect(login.body.data.user.isEmailVerified).toBe(true);
    token = login.body.data.token;
    expect((await me(token)).body.data.email).toBe(email);
  });

  it('refuse a second account with the same email', async () => {
    expect((await post('/register', { name: 'Someone', email, phone: '+15551112222', password: 'Password123!' })).status).toBe(409);
  });

  it('reset a forgotten password, which signs out old sessions', async () => {
    const known = await post('/forgot-password', { email });
    const unknown = await post('/forgot-password', { email: 'nobody@autoverse.luxury' });
    expect([known.status, unknown.status]).toEqual([200, 200]);
    expect(unknown.body.message).toBe(known.body.message);
    const code = known.body.data.demoCode;

    // A reset code can't be used to verify an email.
    expect((await post('/verify-otp', { target: email, code })).status).toBe(400);
    expect((await post('/reset-password', { email, code, password: 'BrandNew456!' })).status).toBe(200);
    expect((await me(token)).status).toBe(401);
    expect((await post('/login', { email, password: 'Password123!' })).status).toBe(401);
    expect((await post('/login', { email, password: 'BrandNew456!' })).status).toBe(200);
  });

  it('stop accepting guesses after five wrong codes', async () => {
    const code = (await post('/forgot-password', { email })).body.data.demoCode;
    const wrong = code === '111111' ? '222222' : '111111';
    for (let i = 0; i < 5; i += 1) await post('/reset-password', { email, code: wrong, password: 'BrandNew456!' });
    expect((await post('/reset-password', { email, code, password: 'BrandNew456!' })).status).toBe(429);
  });

  it('can be deleted by their owner, with the password', async () => {
    const fresh = (await post('/login', { email, password: 'BrandNew456!' })).body.data.token;
    const remove = (password) => request(app).delete('/api/users/me').set('Authorization', `Bearer ${fresh}`).send({ password });
    expect((await remove('wrong')).status).toBe(400);
    expect((await remove('BrandNew456!')).status).toBe(200);
    expect((await me(fresh)).status).toBe(401);
    expect((await post('/login', { email, password: 'BrandNew456!' })).status).toBe(401);
  });
});
