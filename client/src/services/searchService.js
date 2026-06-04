import axiosClient from "../utils/axiosClient";

const searchService = {
    searchHotels(params) {
        const url = '/client/search/hotels';
        return axiosClient.get(url, { params });
    }
};

export default searchService;