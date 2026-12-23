import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import express from 'express';
import request from 'supertest';
import website from '../src/website';
import app from '../src/app';

describe('Website pages', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'av-site-'));
  let site;
  beforeAll(() => {
    fs.writeFileSync(path.join(dir, 'index.html'), '<title>x</title><meta name="description" content="y" /><div id="root"></div>');
    site = express().use(website(dir));
  });
  afterAll(() => fs.rmSync(dir, { recursive: true }));

  it('have their own title, and unknown ones are a real 404', async () => {
    const car = await request(site).get('/cars/porsche-911-carrera');
    expect(car.status).toBe(200);
    expect(car.text).toMatch(/<title>Porsche 911 Carrera \|/);
    expect(car.text).toMatch(/og:image" content="http.*porsche-911\.jpg/);
    expect((await request(site).get('/cars/nope')).status).toBe(404);
    expect((await request(site).get('/nope')).status).toBe(404);
    expect((await request(site).get('/models/nope.glb')).status).toBe(404);
    expect((await request(site).get('/admin')).text).toContain('noindex');
    expect((await request(site).get('/sitemap.xml')).text).toContain('/cars/bmw-m5-competition</loc>');
  });

  it('never answer for the API', async () => {
    const res = await request(app).get('/api/nope');
    expect([res.status, res.type]).toEqual([404, 'application/json']);
  });
});
