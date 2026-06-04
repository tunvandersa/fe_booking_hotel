import axiosClient from '../utils/axiosClient';

const userService = {
    getAllUsers() {
        return axiosClient.get('/admin/users');
    },
    getUser(id) {
        return axiosClient.get(`/admin/users/${id}`);
    },
    updateUser(id, data) {
        return axiosClient.put(`/admin/users/${id}`, data);
    },
    deleteUser(id) {
        return axiosClient.delete(`/admin/users/${id}`);
    }
};

export default userService;
