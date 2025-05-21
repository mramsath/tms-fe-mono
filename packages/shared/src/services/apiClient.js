import axios from "axios";

const apiClient = axios.create({
  // baseURL: 'http://localhost:4123/admin/api',
  // baseURL: 'http://localhost:8084/admin/api',
  // baseURL: 'https://tms-admin.com/admin/api',
  // baseURL: "https://api.admin.tms.evxtest.monster/admin/api",
  baseURL: import.meta.env.VITE_BACKEND_API,
  // baseURL: '/admin/api',
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    "Access-Control-Allow-Origin": "*",
  },
});

// Add a request interceptor to include the auth token in headers
apiClient.interceptors.request.use(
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

export default apiClient;
