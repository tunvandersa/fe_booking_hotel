import axiosClient from "../utils/axiosClient";
const hotelService = {
    getAll() {
        const url = '/client/hotel/list';
        return axiosClient.get(url);
    },
    getById(id) {
        const url = `/client/hotel/${id}`;
        return axiosClient.get(url);
    },
    getRoomTypesByHotel(hotelId) {
        const url = `/client/hotel/${hotelId}/room-types`;
        return axiosClient.get(url);
    }
}

export default hotelService;