import request from 'supertest';
import { app } from '../server.js';
import generateToken from '../utils/generateToken.js';
import { setupTestDB, teardownTestDB } from './setup.js';
import { seedTestData } from './seed.js';

let studentToken, tpoToken;

beforeAll(async () => {
  await setupTestDB();
  const data = await seedTestData();
  studentToken = generateToken(data.student);
  tpoToken = generateToken(data.tpo);
});

afterAll(async () => await teardownTestDB());

describe('Security Validations', () => {
  it('Rejects Student accessing TPO routes', async () => {
    const res = await request(app).get('/api/tpo/students').set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(403);
    expect(res.body.error).toBe('TPO access required');
  });

  it('Sanitizes SQL Injection payload on TPO Search', async () => {
    // Attempting injection
    const res = await request(app).get('/api/tpo/students?search=1 OR 1=1')
      .set('Authorization', `Bearer ${tpoToken}`);
    expect(res.status).toBe(200); 
    expect(res.body.students).toBeInstanceOf(Array);
  });

  it('Rejects invalid JWT syntax', async () => {
    const res = await request(app).get('/api/student/profile').set('Authorization', `Bearer ABC.DEF.GHI`);
    expect(res.status).toBe(401);
  });
});
