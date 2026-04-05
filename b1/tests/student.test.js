import request from 'supertest';
import { app } from '../server.js';
import { setupTestDB, teardownTestDB } from './setup.js';
import { seedTestData } from './seed.js';
import generateToken from '../utils/generateToken.js';

let token, studentId;

beforeAll(async () => {
  await setupTestDB();
  const data = await seedTestData();
  token = generateToken(data.student);
  studentId = data.student.id;
});

afterAll(async () => await teardownTestDB());

describe('Student Endpoints', () => {
  it('Fetches student profile', async () => {
    const res = await request(app).get('/api/student/profile').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.profile.roll_no).toBe('2025CS01');
  });

  it('Updates student profile', async () => {
    const res = await request(app).put('/api/student/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ batch_year: '2026' });
    expect(res.status).toBe(200);
    expect(res.body.profile.batch_year).toBe('2026');
  });

  it('Submits a valid score and creates assessment', async () => {
    const res = await request(app).post('/api/student/scores')
      .set('Authorization', `Bearer ${token}`)
      .send({ type: 'dsa', score: 85, details: { totalQuestions: 10 } });
    
    expect(res.status).toBe(200);
    expect(res.body.assessment.score).toBe(85);
    expect(res.body.newReadinessScore).toBeDefined();
  });

  it('Rejects scores > 100', async () => {
    const res = await request(app).post('/api/student/scores')
      .set('Authorization', `Bearer ${token}`)
      .send({ type: 'dsa', score: 150 });
    expect(res.status).toBe(400);
  });
});
