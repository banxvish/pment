import request from 'supertest';
// use the exact path to express app
import { app } from '../server.js'; 
import { setupTestDB, teardownTestDB } from './setup.js';
import { seedTestData } from './seed.js';

beforeAll(async () => await setupTestDB());
afterAll(async () => await teardownTestDB());

describe('Auth Endpoints', () => {
  it('Registers a new student', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'New Student', email: 'new@test.com', password: 'password123',
      role: 'student', rollNo: '12345', department: 'CSE', batch_year: '2024'
    });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
  });

  it('Fails duplicate email registration', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Duplicate', email: 'new@test.com', password: 'password123',
    });
    expect(res.status).toBe(409);
  });

  it('Logs in successfully', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'new@test.com', password: 'password123'
    });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it('Fails login with wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'new@test.com', password: 'wrongpassword'
    });
    expect(res.status).toBe(401);
  });

  it('Blocks access without token', async () => {
    const res = await request(app).get('/api/student/profile');
    expect(res.status).toBe(401);
  });
});
