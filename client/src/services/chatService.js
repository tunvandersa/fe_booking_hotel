// src/services/chatService.js
import axiosClient from "../utils/axiosClient";

const chatService = {

  askBot(message, history) {
    const url = '/client/chat/ask';
    return axiosClient.post(url, { message, history });
  }
};

export default chatService;
