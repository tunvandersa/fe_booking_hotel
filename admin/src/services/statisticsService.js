import axiosClient from "../utils/axiosClient";

const statisticsService = {
  getDashboardData: (year, month) => {
    return axiosClient.get("/admin/statistics/dashboard", {
        params: { year, month }
    });
  },
};

export default statisticsService;
