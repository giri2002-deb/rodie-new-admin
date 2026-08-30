import { axiosClient } from './axiosClient';

export const notificationApi = {
  getNotifications: async () => {
    const { data } = await axiosClient.get('/notifications');
    return data;
  },

  markRead: async (notificationId: number) => {
    const { data } = await axiosClient.put(`/notifications/${notificationId}/read`);
    return data;
  },

  markAllRead: async () => {
    const { data } = await axiosClient.put('/notifications/read-all');
    return data;
  }
};
