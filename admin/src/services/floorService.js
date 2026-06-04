import axiosClient from "../utils/axiosClient";

const floorService = {
  // Lấy danh sách tất cả tầng
  getAllFloors() {
    const url = '/admin/floor/list';
    return axiosClient.get(url);
  },

  // Lấy danh sách tầng theo khách sạn
  getFloorsByHotelId(hotelId) {
    const url = `/admin/floor/hotel/${hotelId}`;
    return axiosClient.get(url);
  },

  // Lấy thông tin tầng theo ID
  getFloorById(floorId) {
    const url = `/admin/floor/${floorId}`;
    return axiosClient.get(url);
  },

  // Tạo tầng mới
  createFloor(data) {
    const url = '/admin/floor/create';
    return axiosClient.post(url, data);
  },

  // Cập nhật tầng
  updateFloor(floorId, data) {
    const url = `/admin/floor/update/${floorId}`;
    return axiosClient.put(url, data);
  },

  // Xóa tầng
  deleteFloor(floorId) {
    const url = `/admin/floor/delete/${floorId}`;
    return axiosClient.delete(url);
  },
};

export default floorService;
