import axios from 'axios';

const ML_URL = process.env.ML_SERVICE_URL || 'http://localhost:5001';
const TIMEOUT = 10000;

async function callML(method, path, data, retries = 1) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await axios({ method, url: `${ML_URL}${path}`, data, timeout: TIMEOUT });
      return res.data;
    } catch (err) {
      if (attempt === retries) {
        throw new Error(`ML service unavailable: ${err.message}`);
      }
    }
  }
}

export async function predictStudent(studentData) {
  return callML('post', '/predict', studentData);
}

export async function predictBatch(studentsArray) {
  return callML('post', '/predict/batch', { students: studentsArray });
}

export async function analyzeGaps(scores) {
  return callML('post', '/gaps/analyze', scores);
}

export async function getRecommendations(scores, gaps) {
  return callML('post', '/recommendations', { scores, gaps });
}

export async function checkMLHealth() {
  try {
    const res = await axios.get(`${ML_URL}/health`, { timeout: 5000 });
    return res.data?.status === 'ok';
  } catch {
    return false;
  }
}
