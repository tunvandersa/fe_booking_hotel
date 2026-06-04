import axiosClient from "../utils/axiosClient";

const userService = {
    // Lấy thông tin profile
    getProfile() {
        const url = '/user/profile';
        return axiosClient.get(url);
    },

    // Cập nhật thông tin profile
    updateProfile(userData) {
        const url = '/user/profile';
        return axiosClient.put(url, userData);
    },

    // Cập nhật mật khẩu
    changePassword(passwordData) {
        const url = '/user/change-password';
        return axiosClient.post(url, passwordData);
    }
};

export default userService;
