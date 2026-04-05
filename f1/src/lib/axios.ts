import axios from 'axios';
import { toast } from 'sonner';

export const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    console.log(`[API RESPONSE] ${response.config.url}`, response.data);
    return response;
  },
  async (error) => {
    const config = error?.config;
    console.error(`[API ERROR] ${config?.url}`, error);

    // 1. Backend totally down
    if (error.code === 'ERR_NETWORK' || !error.response) {
      toast.error('Backend not reachable', { description: 'Ensure the API server is running.' });
      
      // Auto retry logic (retry once)
      if (!config._retryCount) {
        config._retryCount = 1;
        toast('Retrying connection...');
        await new Promise(resolve => setTimeout(resolve, 1000));
        return api(config);
      }
    }

    // 2. 401 Unauthorized
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/auth';
    }

    // 3. Output to console for mapping and errors
    if (error.response?.data?.errors) {
      toast.error(error.response.data.errors.join(', '));
    } else if (error.response?.data?.error) {
      toast.error(error.response.data.error);
    }

    return Promise.reject(error);
  }
);
