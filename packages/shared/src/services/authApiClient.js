// filepath: /home/aathik/Desktop/EverestX/tms-frontend/host/src/services/authApiClient.js
import axios from 'axios';

const authApiClient = axios.create({
  baseURL: 'https://api.auth.dev.tms.kainglobe.com/auth/api/v1', // Replace with your actual base URL
  // baseURL: 'http://localhost:8086/auth/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  
  // Custom parameter serializer to ensure proper URL encoding
  paramsSerializer: {
    encode: (param, key) => {
      // Use encodeURIComponent to ensure proper encoding of special characters like commas
      return encodeURIComponent(param);
    }
  }
});

// Add a request interceptor to include the auth token in headers
authApiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      // console.log('Authorization header set:', config.headers.Authorization);
    } else {
      console.warn('No token found in localStorage');
    }
    // console.log('Request config:', config);
    return config;
  },
  (error) => {
    console.error('Error in request interceptor:', error);
    return Promise.reject(error);
  }
);

export default authApiClient;
