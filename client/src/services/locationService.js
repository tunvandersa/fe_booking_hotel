import axiosClient from "../utils/axiosClient";

const locationService = {
    getAll() {
        const url = '/client/location/list';
        return axiosClient.get(url);
    }
};

export default locationService;
