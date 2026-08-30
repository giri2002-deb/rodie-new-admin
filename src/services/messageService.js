import { apiClient } from './interceptor';

export const MessageService = {
  getChat: async (parcelId) => {
    const { data } = await apiClient.get(`/parcels/${parcelId}/messages`);
    return data;
  },
  sendMessage: async (parcelId, payload) => {
    const { data } = await apiClient.post(`/parcels/${parcelId}/messages`, payload);
    return data;
  }
};
