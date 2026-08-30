import { apiClient } from './interceptor';

export const PaymentService = {
  create: async (parcelId, payload) => {
    const { data } = await apiClient.post(`/payments/${parcelId}`, payload);
    return data;
  },
  getByParcel: async (parcelId) => {
    const { data } = await apiClient.get(`/payments/${parcelId}`);
    return data;
  },
  getStatus: async (parcelId) => {
    const { data } = await apiClient.get(`/payments/${parcelId}/status`);
    return data;
  }
};
