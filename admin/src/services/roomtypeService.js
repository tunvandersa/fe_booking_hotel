import axiosClient from "../utils/axiosClient";

const roomtypeService = {
  createRoomType(formData) {
    const url = `/admin/roomtype/create`;
    return axiosClient.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  getAllRoomTypes(hotelId) {
    const url = `/admin/roomtype/list?hotelId=${hotelId}`;
    return axiosClient.get(url);
  },
  getAllCategories() {
    const url = '/admin/roomtype/categories/list';
    return axiosClient.get(url);
  },
  getRoomTypeById(id) {
    const url = `/admin/roomtype/${id}`;
    return axiosClient.get(url);
  },
  updateRoomType(id, formData) {
    const url = `/admin/roomtype/update/${id}`;
    return axiosClient.put(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // RoomTypeCategory methods
  createCategory(data) {
    const url = '/admin/roomtype/categories/create';
    return axiosClient.post(url, data);
  },
  getCategoryById(id) {
    const url = `/admin/roomtype/categories/${id}`;
    return axiosClient.get(url);
  },
  updateCategory(id, data) {
    const url = `/admin/roomtype/categories/update/${id}`;
    return axiosClient.put(url, data);
  },
  deleteCategory(id) {
    const url = `/admin/roomtype/categories/delete/${id}`;
    return axiosClient.delete(url);
  },
  deleteRoomType(id) {
    const url = `/admin/roomtype/delete/${id}`;
    return axiosClient.delete(url);
  },
};

export default roomtypeService;
