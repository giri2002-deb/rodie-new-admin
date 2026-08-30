import { axiosClient } from './axiosClient';

export const chatApi = {
  create: async (parcelId: string) => {
    const { data } = await axiosClient.post('/chats', { parcelId });
    return data;
  },

  getChats: async () => {
    const { data } = await axiosClient.get('/chats');
    return data;
  },

  getMyChats: async () => {
    const { data } = await axiosClient.get('/chats');
    return data;
  },

  getMessages: async (chatId: string) => {
    const { data } = await axiosClient.get(`/chats/${chatId}/messages`);
    return data;
  },

  getChatHistory: async (chatId: string) => {
    const { data } = await axiosClient.get(`/chats/${chatId}/messages`);
    return data;
  },

  sendMessage: async (chatId: string, text: string) => {
    const { data } = await axiosClient.post(`/chats/${chatId}/messages`, { messageText: text });
    return data;
  },

  markAsRead: async (chatId: string) => {
    const { data } = await axiosClient.put(`/chats/${chatId}/read`);
    return data;
  }
};
