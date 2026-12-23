import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';

describe('AUTOVERSE Cars & Showroom API', () => {
  it('lists seeded luxury cars and metadata', async () => {
    const res = await request(app).get('/api/cars');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(6);

    const meta = await request(app).get('/api/cars/meta');
    expect(meta.status).toBe(200);
    expect(meta.body.data.brands.length).toBeGreaterThanOrEqual(6);
  });

  it('filters vehicles by brand and price range', async () => {
    const res = await request(app).get('/api/cars?brand=porsche&minPrice=100000');
    expect(res.status).toBe(200);
    expect(res.body.data.some((c) => c.slug === 'porsche-911-carrera')).toBe(true);
  });

  it('retrieves individual car details including 3D hotspots and specs', async () => {
    const res = await request(app).get('/api/cars/porsche-911-carrera');
    expect(res.status).toBe(200);
    expect(res.body.data.specifications.horsepower).toBe(443);
    expect(res.body.data.models3D[0].hotspots.length).toBeGreaterThan(0);
  });

  it('retrieves luxury accessories', async () => {
    const res = await request(app).get('/api/accessories');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(6);
  });
});
