import axiosClient from '../utils/axiosClient';

const bookingService = {
  getAllBookings(search) {
    return axiosClient.get('/admin/bookings', { params: { search } });
  },
  updateBookingStatus(id, status) {
    return axiosClient.put(`/admin/bookings/${id}/status`, JSON.stringify(status), {
        headers: {
            'Content-Type': 'application/json'
        }
    });
  },
  deleteBooking(id) {
    return axiosClient.delete(`/admin/bookings/${id}`);
  }
};

export default bookingService;
