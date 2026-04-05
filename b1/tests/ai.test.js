import request from 'supertest';
import nock from 'nock';
import { app } from '../server.js';
import { setupTestDB, teardownTestDB } from './setup.js';
import { seedTestData } from './seed.js';
import generateToken from '../utils/generateToken.js';

let token;

beforeAll(async () => {
  await setupTestDB();
  const data = await seedTestData();
  token = generateToken(data.student);
});

afterAll(async () => await teardownTestDB());

describe('AI Integration & Caching', () => {
  it('Handles ML Service returning Prediction', async () => {
    nock('http://localhost:5001')
      .get('/health').reply(200, { status: 'ok' })
      .post('/predict').reply(200, {
        prediction: { placed_prediction: 1, readiness_score: 80, placement_probability: 88, readiness_category: 'Ready' }, gaps: [], recommendations: []
      });

    const res = await request(app).post('/api/ai/analyze').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.cached).toBe(false);
    expect(res.body.data.prediction.readiness_score).toBe(80);
  });

  it('Returns Cached response on second call rapidly', async () => {
    const res = await request(app).post('/api/ai/analyze').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.cached).toBe(true);  // Proves cache was hit
  });

  it('Returns 503 if ML Service is down (and no cache)', async () => {
    await request(app).post('/api/ai/regenerate').set('Authorization', `Bearer ${token}`); // invalidates cache
    
    nock.cleanAll();
    nock('http://localhost:5001').get('/health').reply(500); // simulate ML crash

    const res = await request(app).post('/api/ai/analyze').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(503);
  });
});
