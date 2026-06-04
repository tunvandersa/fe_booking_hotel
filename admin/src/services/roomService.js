import axiosClient from "../utils/axiosClient";

const roomService = {
  getAllRooms: (hotelId) => {
    return axiosClient.get(`/admin/room/list?hotelId=${hotelId}`);
  },
  getRoomsByFloor: (floorId) => {
    return axiosClient.get(`/admin/room/by-floor/${floorId}`);
  },
  getRoomsByType: (roomTypeId) => {
    return axiosClient.get(`/admin/room/by-roomtype/${roomTypeId}`);
  },
  getAvailableRooms: (hotelId) => {
    return axiosClient.get(`/admin/room/available?hotelId=${hotelId}`);
  },
  getRoomById: (id) => {
    return axiosClient.get(`/admin/room/${id}`);
  },
  createRoom: (roomData) => {
    return axiosClient.post(`/admin/room/create`, roomData);
  },
  updateRoom: (id, roomData) => {
    return axiosClient.put(`/admin/room/${id}`, roomData);
  },
  deleteRoom: (id) => {
    return axiosClient.delete(`/admin/room/${id}`);
  },
};

export default roomService;