import axiosClient from '../utils/axiosClient';

const hotelService = {
  createHotel(formData) {
    const url = '/admin/hotel/create';
    return axiosClient.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      }
    });
  },

  getAll(params) {
    const url = '/admin/hotel/list';
    return axiosClient.get(url, { params });
  },

  // Lấy chi tiết khách sạn
  getById(id) {
    const url = `/admin/hotel/${id}`;
    return axiosClient.get(url);
  },

  // Cập nhật khách sạn
  updateHotel(id, formData) {
    const url = `/admin/hotel/${id}`;
    return axiosClient.put(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      }
    });
  },

  // Xóa khách sạn
  deleteHotel(id) {
    const url = `/admin/hotel/${id}`;
    return axiosClient.delete(url);
  }
};

export default hotelService;
