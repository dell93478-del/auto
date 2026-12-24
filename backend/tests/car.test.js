import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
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

  it('offers the newer cars, with files that exist', async () => {
    const cars = (await request(app).get('/api/cars')).body.data;
    expect(cars.length).toBe(12);
    expect(new Set(cars.map((c) => c.slug)).size).toBe(12);
    for (const c of cars) {
      expect(c.brand?.name, c.slug).toBeTruthy();
      expect(c.category?.name, c.slug).toBeTruthy();
      for (const url of [c.images[0].url, c.models3D[0].exteriorGlbUrl]) {
        expect(fs.existsSync(path.join(__dirname, '../../frontend/public', url)), url).toBe(true);
      }
    }
  });

  it('retrieves luxury accessories', async () => {
    const res = await request(app).get('/api/accessories');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(6);
  });
});
