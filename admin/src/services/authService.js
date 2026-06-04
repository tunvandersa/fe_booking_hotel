import axiosClient from "../utils/axiosClient";

const authService = {
  // Đăng nhập
  login(credentials) {
    const url = '/auth/login';
    return axiosClient.post(url, credentials);
  },

  // Đăng ký
  register(userData) {
    const url = '/auth/signup';
    return axiosClient.post(url, userData);
  },

  // Lấy thông tin user từ localStorage
  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      return JSON.parse(userStr);
    }
    return null;
  },

  // Lưu thông tin user
  setCurrentUser(user) {
    localStorage.setItem('user', JSON.stringify(user));
  },

  // Lấy token
  getToken() {
    return localStorage.getItem('token');
  },

  // Lưu token
  setToken(token) {
    localStorage.setItem('token', token);
  },

  // Đăng xuất
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Kiểm tra đã đăng nhập chưa
  isAuthenticated() {
    return !!this.getToken();
  },

  // Kiểm tra có phải admin không
  isAdmin() {
    const user = this.getCurrentUser();
    return user && user.roles && user.roles.includes('Admin');
  }
};

export default authService;
