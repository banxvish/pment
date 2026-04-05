import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Auto-inject token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Helper to auto-login as the test student for the dashboard
export const autoLoginStudent = async () => {
  if (localStorage.getItem('token')) return; // already logged in
  try {
    const res = await api.post('/auth/login', {
      email: 'student@test.com',
      password: 'password123'
    });
    localStorage.setItem('token', res.data.token);
    return res.data.token;
  } catch (err) {
    console.error("Auto-login failed. Ensure backend has seed data.", err);
  }
}
