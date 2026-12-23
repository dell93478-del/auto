import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { business } from '../src/config/business';

describe('AUTOVERSE Bookings & Favourites API', () => {
  it('requires authentication for private booking routes', async () => {
    const res = await request(app).get('/api/bookings/my');
    expect(res.status).toBe(401);
  });

  it('creates a test-drive booking and toggles favourites for authenticated user', async () => {
    const before = Date.now();
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'alex@autoverse.luxury',
      password: 'Autoverse@2026'
    });
    expect(loginRes.status).toBe(200);
    const token = loginRes.body.data.token;

    const bookingRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({
        carId: 'car-bmw-m5',
        bookingType: 'TEST_DRIVE',
        scheduledDate: new Date(before + 86400000 * 5).toISOString(),
        showroomCity: business.showrooms[1].name,
        selectedColor: '#11141B',
        notes: 'Afternoon track-mode demonstration'
      });

    expect(bookingRes.status).toBe(201);
    expect(bookingRes.body.data.status).toBe('PENDING');

    const myRes = await request(app)
      .get('/api/bookings/my')
      .set('Authorization', `Bearer ${token}`);
    expect(myRes.status).toBe(200);
    expect(myRes.body.data.length).toBeGreaterThanOrEqual(1);

    const favRes = await request(app)
      .post('/api/favourites/toggle')
      .set('Authorization', `Bearer ${token}`)
      .send({ carId: 'car-aston-db12' });
    const again = await request(app).post('/api/favourites/toggle').set('Authorization', `Bearer ${token}`).send({ carId: 'car-aston-db12' });
    expect([favRes.body.data.favourited, again.body.data.favourited].sort()).toEqual([false, true]);
  });
});
