import axios from 'axios';
import { ENV } from '../config/env';

export const axiosClient = axios.create({
  baseURL: ENV.apiEndpointBaseUrl,
  headers: {
    'Content-Type': 'application/json'
  }
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('roadie_token');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    const isAuthRequest = url === '/auth/login' || url === '/auth/google' || url === '/auth/signup';
    if (error.response?.status === 401 && !isAuthRequest) {
      localStorage.removeItem('roadie_token');
      localStorage.removeItem('roadie_current_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
