import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';

describe('AUTOVERSE Auth & OTP API', () => {
  const uniqueEmail = `driver_${Date.now()}@autoverse.luxury`;
  const uniquePhone = `+1555${String(Date.now()).slice(-7)}`;
  let emailOtp;
  let phoneOtp;
  let token;

  it('registers a new user and dispatches email + phone OTPs', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Marcus Sterling',
      email: uniqueEmail,
      phone: uniquePhone,
      password: 'Password123!'
    });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.otp.email.demoCode).toHaveLength(6);
    expect(res.body.data.otp.phone.demoCode).toHaveLength(6);
    emailOtp = res.body.data.otp.email.demoCode;
    phoneOtp = res.body.data.otp.phone.demoCode;
    token = res.body.data.token;
  });

  it('verifies email OTP and phone OTP', async () => {
    const emailRes = await request(app).post('/api/auth/verify-otp').send({
      target: uniqueEmail,
      channel: 'EMAIL',
      code: emailOtp
    });
    expect(emailRes.status).toBe(200);
    expect(emailRes.body.data.verified).toBe(true);

    const phoneRes = await request(app).post('/api/auth/verify-otp').send({
      target: uniquePhone,
      channel: 'PHONE',
      code: phoneOtp
    });
    expect(phoneRes.status).toBe(200);
    expect(phoneRes.body.data.verified).toBe(true);
  });

  it('logs in and returns authenticated profile', async () => {
    const loginRes = await request(app).post('/api/auth/login').send({
      email: uniqueEmail,
      password: 'Password123!'
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data.user.isEmailVerified).toBe(true);
    expect(loginRes.body.data.user.isPhoneVerified).toBe(true);

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.email).toBe(uniqueEmail);
  });
});
