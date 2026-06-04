import axiosClient from "../utils/axiosClient";

const locationService = {
  // Lấy danh sách tất cả địa điểm
  getAllLocations() {
    const url = '/admin/location/list';
    return axiosClient.get(url);
  },

  // Lấy thông tin địa điểm theo ID
  getLocationById(locationId) {
    const url = `/admin/location/${locationId}`;
    return axiosClient.get(url);
  },

  // Tạo địa điểm mới
  createLocation(data) {
    const url = '/admin/location/create';
    return axiosClient.post(url, data);
  },

  // Cập nhật địa điểm
  updateLocation(locationId, data) {
    const url = `/admin/location/update/${locationId}`;
    return axiosClient.put(url, data);
  },

  // Xóa địa điểm
  deleteLocation(locationId) {
    const url = `/admin/location/delete/${locationId}`;
    return axiosClient.delete(url);
  },
};

export default locationService;
