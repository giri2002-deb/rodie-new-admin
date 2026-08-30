import { apiClient } from './interceptor';

export const NotificationService = {
  getMine: async () => {
    const { data } = await apiClient.get('/notifications');
    return data;
  },
  markRead: async (id) => {
    const { data } = await apiClient.put(`/notifications/${id}/read`);
    return data;
  }
};
