import request from 'supertest';
import { app } from '../server.js';
import { setupTestDB, teardownTestDB } from './setup.js';
import { seedTestData } from './seed.js';
import generateToken from '../utils/generateToken.js';

let tpoToken, studentToken;

beforeAll(async () => {
  await setupTestDB();
  const data = await seedTestData();
  tpoToken = generateToken(data.tpo);
  studentToken = generateToken(data.student);
});

afterAll(async () => await teardownTestDB());

describe('Announcement Endpoints', () => {
  let announcementId;

  it('Allows TPO to create an announcement', async () => {
    const res = await request(app).post('/api/announcements')
      .set('Authorization', `Bearer ${tpoToken}`)
      .send({ title: 'Test Announcement', body: 'This is a test.', type: 'general' });
    
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.announcement.id).toBeDefined();
    announcementId = res.body.announcement.id;
  });

  it('Allows Student to fetch announcements', async () => {
    const res = await request(app).get('/api/announcements')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(200);
    expect(res.body.announcements.length).toBeGreaterThan(0);
    expect(res.body.announcements[0].title).toBe('Test Announcement');
  });

  it('Allows Student to mark an announcement as read', async () => {
    const res = await request(app).post('/api/announcements/read')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ announcement_id: announcementId });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
