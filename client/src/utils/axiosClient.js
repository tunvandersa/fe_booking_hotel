// src/utils/axiosClient.js
import axios from 'axios';

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
  
  // QUAN TRỌNG NHẤT: Cho phép gửi kèm Cookies trong request
  withCredentials: true 
});

// Request Interceptor: Thêm token vào header nếu có
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Vẫn giữ nguyên để xử lý lỗi
axiosClient.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    const { response } = error;
    if (response) {
      if (response.status === 401) {
        // Backend sẽ có endpoint logout để xóa cookie
        // window.location.href = '/login'; 
      }
    }
    return Promise.reject(error);
  }
);

export default axiosClient;