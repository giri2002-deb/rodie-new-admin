import { axiosClient } from './axiosClient';

export const paymentApi = {
  getByParcel: async (parcelId: string) => {
    const { data } = await axiosClient.get(`/payments/parcel/${parcelId}`);
    return data;
  },

  payParcel: async (parcelId: string, payload: { paymentMethod: 'CARD' | 'CASH' | 'UPI' | 'WALLET' | 'NETBANKING'; amount: number }) => {
    const { data } = await axiosClient.post(`/payments/parcel/${parcelId}`, payload);
    return data;
  },

  getMyPayments: async () => {
    const { data } = await axiosClient.get('/payments/my');
    return data;
  },

  getTravelerEarnings: async () => {
    const { data } = await axiosClient.get('/payments/traveler/earnings');
    return data;
  },

  getTravelerPayments: async () => {
    const { data } = await axiosClient.get('/payments/traveler/list');
    return data;
  }
};
