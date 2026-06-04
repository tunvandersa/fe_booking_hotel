import axiosClient from "../utils/axiosClient";

const bookingService = {
    // Lấy tất cả bookings
    getAll(params) {
        const url = '/client/booking';
        return axiosClient.get(url, { params });
    },

    // Tìm kiếm phòng trống
    searchAvailableRooms(params) {
        const url = '/client/search/hotels';
        return axiosClient.get(url, { params });
    },

    // Thêm phòng vào session
    addRoomToSession(data) {
        const url = '/client/booking/session/add-room';
        return axiosClient.post(url, data);
    },

    // Xóa phòng khỏi session
    removeRoomFromSession(data) {
        const url = '/client/booking/session/remove-room';
        return axiosClient.post(url, data);
    },

    // Lấy thông tin session hiện tại
    getBookingSession() {
        const url = '/client/booking/session';
        return axiosClient.get(url);
    },

    // Xóa toàn bộ session
    clearBookingSession() {
        const url = '/client/booking/session';
        return axiosClient.delete(url);
    },

    // Tạo booking từ session
    createBooking(bookingData) {
        const url = '/client/booking/create';
        return axiosClient.post(url, bookingData);
    },

    // Checkout - hoàn tất đặt phòng
    checkout(checkoutData) {
        const url = '/client/booking/checkout';
        return axiosClient.post(url, checkoutData);
    },

    // Lấy danh sách booking của người dùng hiện tại
    getMyBookings() {
        const url = '/client/booking/my-bookings';
        return axiosClient.get(url);
    },

    // Lấy chi tiết booking
    getBookingDetail(id) {
        const url = `/client/booking/${id}`;
        return axiosClient.get(url);
    },

    // Hủy booking
    cancelBooking(id) {
        const url = `/client/booking/cancel/${id}`;
        return axiosClient.post(url);
    },

    // Upgrade
    getAvailableUpgrades(bookingId, detailId) {
        return axiosClient.get(`/client/booking/${bookingId}/details/${detailId}/upgrades`);
    },

    upgradeRoom(bookingId, data) {
        return axiosClient.post(`/client/booking/${bookingId}/upgrade`, data);
    }
};

export default bookingService;
