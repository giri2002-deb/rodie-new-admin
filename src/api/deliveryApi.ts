import { axiosClient } from './axiosClient';

export const deliveryApi = {
  getMyDeliveries: async () => {
    const { data } = await axiosClient.get('/deliveries/my');
    return data;
  },

  getById: async (deliveryId: string) => {
    const { data } = await axiosClient.get(`/deliveries/${deliveryId}`);
    return data;
  },

  confirmPickup: async (deliveryId: string, otp: string) => {
    const { data } = await axiosClient.post(`/deliveries/${deliveryId}/confirm-pickup`, { otp });
    return data;
  },

  startTransit: async (deliveryId: string) => {
    const { data } = await axiosClient.put(`/deliveries/${deliveryId}/start`);
    return data;
  },

  pickup: async (deliveryId: string) => {
    const { data } = await axiosClient.put(`/deliveries/${deliveryId}/pickup`);
    return data;
  },

  start: async (deliveryId: string) => {
    const { data } = await axiosClient.put(`/deliveries/${deliveryId}/start`);
    return data;
  },

  sendOtp: async (deliveryId: string) => {
    const { data } = await axiosClient.post(`/deliveries/${deliveryId}/send-otp`);
    return data;
  },

  verifyOtp: async (deliveryId: string, otp: string) => {
    const { data } = await axiosClient.post(`/deliveries/${deliveryId}/verify-otp`, { otp });
    return data;
  },

  complete: async (deliveryId: string) => {
    const { data } = await axiosClient.put(`/deliveries/${deliveryId}/complete`);
    return data;
  }
};
