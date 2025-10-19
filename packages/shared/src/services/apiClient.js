import axios from "axios";
import { createAuthErrorInterceptor } from '../utils/authUtils';

const baseURL = import.meta.env.VITE_BACKEND_API;
console.log('baseURL - apiClient', baseURL);

const adminApiClient = axios.create({
  // baseURL: "https://api.admin.tms.kainglobe.com/admin/api",

  baseURL: import.meta.env.VITE_BACKEND_API,
  
  // baseURL: '/admin/api',

  // baseURL: 'http://localhost:3000/api/everestx/tms',
  // baseURL: 'https://backend-api-nu-three.vercel.app/api/everestx/tms',

  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    "Access-Control-Allow-Origin": "*",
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
adminApiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      // console.log('Authorization header set:', config.headers.Authorization);
    } else {
      console.warn("No token found in localStorage");
    }
    // console.log('Request config:', config);
    return config;
  },
  (error) => {
    console.error("Error in request interceptor:", error);
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle authentication errors
adminApiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Get keycloak instance from window if available (set by useAuth hook)
    const keycloak = window.keycloakInstance;
    const authErrorInterceptor = createAuthErrorInterceptor(keycloak);
    return authErrorInterceptor(error);
  }
);

export default adminApiClient;
