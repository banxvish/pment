import request from 'supertest';
import { app } from '../server.js';
import { setupTestDB, teardownTestDB } from './setup.js';
import { seedTestData } from './seed.js';
import generateToken from '../utils/generateToken.js';

let tpoToken;

beforeAll(async () => {
  await setupTestDB();
  const data = await seedTestData();
  tpoToken = generateToken(data.tpo);
});

afterAll(async () => await teardownTestDB());

describe('TPO Endpoints', () => {
  it('Fetches students with pagination', async () => {
    const res = await request(app).get('/api/tpo/students?page=1&limit=10')
      .set('Authorization', `Bearer ${tpoToken}`);
    expect(res.status).toBe(200);
    expect(res.body.students).toBeInstanceOf(Array);
    expect(res.body.pagination).toBeDefined();
    expect(res.body.pagination.total).toBeGreaterThan(0);
  });

  it('Fetches analytics dashboard counters', async () => {
    const res = await request(app).get('/api/tpo/analytics')
      .set('Authorization', `Bearer ${tpoToken}`);
    expect(res.status).toBe(200);
    expect(res.body.analytics).toBeDefined();
    expect(res.body.analytics.total_students).toBeGreaterThan(0);
  });

  it('Exports students CSV payload', async () => {
    const res = await request(app).get('/api/tpo/export')
      .set('Authorization', `Bearer ${tpoToken}`);
    expect(res.status).toBe(200);
    expect(res.header['content-type']).toMatch(/text\/csv/);
  });
});
