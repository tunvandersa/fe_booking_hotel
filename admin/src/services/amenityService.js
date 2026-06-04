import axiosClient from "../utils/axiosClient";

const amenityService = {
  // Lấy danh sách nhóm tiện ích
  getAmenityCategories() {
    const url = '/admin/amenity/list_category';
    return axiosClient.get(url);
  },
  
  // Tạo tiện ích mới
  createAmenity(formData) {
    const url = '/admin/amenity/create';
    return axiosClient.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Lấy tiện ích theo ID
  getAmenityById(amenityId) {
    const url = `/admin/amenity/get/${amenityId}`;
    return axiosClient.get(url);
  },

  // Cập nhật tiện ích
  updateAmenity(amenityId, formData) {
    const url = `/admin/amenity/update/${amenityId}`;
    return axiosClient.put(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Xóa tiện ích
  deleteAmenity(amenityId) {
    const url = `/admin/amenity/delete/${amenityId}`;
    return axiosClient.delete(url);
  },

  // Tạo danh mục tiện ích mới
  createAmenityCategory(name) {
    const url = '/admin/amenity/create_category';
    return axiosClient.post(url, { name });
  },
};

export default amenityService;