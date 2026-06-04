import axiosClient from "../utils/axiosClient";

const authService = {
    login(credentials) {
        const url = '/auth/login';
        return axiosClient.post(url, credentials);
    },

    googleLogin(idToken) {
        const url = '/auth/google-login';
        return axiosClient.post(url, { idToken });
    },

    register(userData) {
        const url = '/auth/signup';
        return axiosClient.post(url, userData);
    },

    // Lưu token vào localStorage
    setToken(token) {
        localStorage.setItem('token', token);
    },

    // Lấy token từ localStorage
    getToken() {
        return localStorage.getItem('token');
    },

    // Xóa token (logout)
    removeToken() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },

    // Lưu thông tin user
    setUser(user) {
        localStorage.setItem('user', JSON.stringify(user));
    },

    // Lấy thông tin user
    getUser() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },

    // Kiểm tra đã đăng nhập chưa
    isLoggedIn() {
        return !!this.getToken();
    }
};

export default authService;
