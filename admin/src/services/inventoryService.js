import axiosClient from '../utils/axiosClient';

const inventoryService = {
  createInventory(hotelId, startDate, endDate) {
    const url = `/admin/inventory/create/${hotelId}`;
    return axiosClient.get(url, { params: { startDate, endDate } });
  },
  
  getInventory(hotelId, startDate, endDate) {
    const url = `/admin/inventory/view/${hotelId}`;
    return axiosClient.get(url, { params: { startDate, endDate } });
  },

  updateInventory(id, data) {
    const url = `/admin/inventory/update/${id}`;
    return axiosClient.put(url, data);
  }
};

export default inventoryService;
