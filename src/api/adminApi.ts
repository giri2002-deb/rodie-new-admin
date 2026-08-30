import { axiosClient } from './axiosClient';

export const adminApi = {
  getStats: async () => {
    const res = await axiosClient.get('/admin/stats');
    return res.data;
  },
  getUsers: async () => {
    const res = await axiosClient.get('/admin/users');
    return res.data;
  },
  getTravelers: async () => {
    const res = await axiosClient.get('/admin/travelers');
    return res.data;
  },
  getOrders: async () => {
    const res = await axiosClient.get('/admin/orders');
    return res.data;
  },
  getDeliveries: async () => {
    const res = await axiosClient.get('/admin/deliveries');
    return res.data;
  },
  getPayments: async () => {
    const res = await axiosClient.get('/admin/payments');
    return res.data;
  },
  getApplications: async () => {
    const res = await axiosClient.get('/admin/applications');
    return res.data;
  },
  toggleUserVerification: async (userId: string) => {
    const res = await axiosClient.put(`/admin/users/${userId}/verify`);
    return res.data;
  },
  blockUser: async (userId: string) => {
    const res = await axiosClient.put(`/admin/users/${userId}/status`);
    return res.data;
  },
  deleteUser: async (userId: string) => {
    const res = await axiosClient.delete(`/admin/users/${userId}`);
    return res.data;
  },
  updateOrderStatus: async (orderId: string, status: string) => {
    const res = await axiosClient.put(`/admin/orders/${orderId}/status?status=${status}`);
    return res.data;
  },
  approveApplication: async (appId: string) => {
    const res = await axiosClient.put(`/admin/applications/${appId}/approve`);
    return res.data;
  },
  rejectApplication: async (appId: string) => {
    const res = await axiosClient.put(`/admin/applications/${appId}/reject`);
    return res.data;
  }
};
