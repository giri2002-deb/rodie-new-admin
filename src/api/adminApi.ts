import { axiosClient } from './axiosClient';

const getCollection = (data: any): any[] => {
  if (Array.isArray(data)) return data;

  for (const key of ['content', 'items', 'data', 'results', 'users', 'travelers', 'orders', 'deliveries', 'payments', 'applications']) {
    const value = data?.[key];
    if (Array.isArray(value)) return value;
    if (value && typeof value === 'object') {
      const nested = getCollection(value);
      if (nested.length > 0) return nested;
    }
  }

  return [];
};

const normalizeAdminRecord = (record: any) => {
  const getPrimaryRole = (roles: string[]) => {
    if (!roles || !roles.length) return 'USER';
    if (roles.includes('ADMIN')) return 'ADMIN';
    if (roles.includes('TRAVELER')) return 'TRAVELER';
    if (roles.includes('SENDER')) return 'SENDER';
    return roles[0];
  };

  return {
    ...record,
    id: record?.id ?? record?.userId ?? record?.user_id ?? record?.orderId ?? record?.parcelId ?? record?.deliveryId,
    name: record?.name ?? record?.username ?? record?.displayName ?? record?.travelerName ?? record?.senderName,
    role: record?.role ?? getPrimaryRole(record?.roles),
    verified: record?.verified ?? (record?.verification?.email === 'verified' || record?.verification?.mobile === 'verified' || record?.verified === true),
    status: record?.status ?? (record?.isActive === false ? 'blocked' : 'active')
  };
};

const getAdminCollection = (data: any) => getCollection(data).map(normalizeAdminRecord);

export const adminApi = {
  getStats: async () => {
    const res = await axiosClient.get('/admin/stats');
    return res.data?.data || res.data;
  },
  getUsers: async (page = 0, size = 20) => {
    const res = await axiosClient.get(`/admin/users?page=${page}&size=${size}`);
    return { data: getAdminCollection(res.data), totalPages: res.data?.totalPages || 1, page: res.data?.number || 0 };
  },
  getTravelers: async (page = 0, size = 20) => {
    const res = await axiosClient.get(`/admin/travelers?page=${page}&size=${size}`); // assuming travelers endpoint also paginated if needed, or just handle Page
    return { data: getAdminCollection(res.data), totalPages: res.data?.totalPages || 1, page: res.data?.number || 0 };
  },
  getOrders: async (page = 0, size = 20) => {
    // backend endpoint is /admin/parcels for parcels/orders
    const res = await axiosClient.get(`/admin/parcels?page=${page}&size=${size}`);
    return { data: getAdminCollection(res.data), totalPages: res.data?.totalPages || 1, page: res.data?.number || 0 };
  },
  getDeliveries: async (page = 0, size = 20) => {
    const res = await axiosClient.get(`/admin/deliveries?page=${page}&size=${size}`);
    return { data: getAdminCollection(res.data), totalPages: res.data?.totalPages || 1, page: res.data?.number || 0 };
  },
  getPayments: async (page = 0, size = 20) => {
    const res = await axiosClient.get(`/admin/payments?page=${page}&size=${size}`);
    return { data: getAdminCollection(res.data), totalPages: res.data?.totalPages || 1, page: res.data?.number || 0 };
  },
  getApplications: async (page = 0, size = 20) => {
    const res = await axiosClient.get(`/admin/delivery-applications?page=${page}&size=${size}`);
    return { data: getAdminCollection(res.data), totalPages: res.data?.totalPages || 1, page: res.data?.number || 0 };
  },
  getPendingTravelers: async (page = 0, size = 20) => {
    const res = await axiosClient.get(`/admin/travelers/pending?page=${page}&size=${size}`);
    return { data: getCollection(res.data), totalPages: res.data?.totalPages || 1, page: res.data?.number || 0 };
  },
  getVerifications: async (status = 'PENDING', page = 0, size = 20) => {
    const res = await axiosClient.get('/admin/verifications', {
      params: { status, page, size }
    });
    const payload = res.data?.data ?? res.data;
    return {
      data: getCollection(payload),
      totalPages: payload?.totalPages || 1,
      page: payload?.number || 0
    };
  },
  getVerification: async (verificationId: string | number) => {
    const { data } = await axiosClient.get(`/admin/verifications/${verificationId}`);
    return data?.data ?? data;
  },
  approveVerification: async (verificationId: string | number, remarks?: string) => {
    const { data } = await axiosClient.put(
      `/admin/verifications/${verificationId}/approve`,
      remarks?.trim() ? { remarks: remarks.trim() } : undefined
    );
    return data;
  },
  rejectVerification: async (verificationId: string | number, reason: string, remarks?: string) => {
    const { data } = await axiosClient.put(`/admin/verifications/${verificationId}/reject`, {
      reason,
      ...(remarks?.trim() ? { remarks: remarks.trim() } : {})
    });
    return data;
  },
  toggleUserVerification: async (userId: string) => {
    const res = await axiosClient.put(`/admin/users/${userId}/roles`, { role: 'TRAVELER', status: 'APPROVED' });
    return res.data;
  },
  updateUserRole: async (userId: string, role: string) => {
    const res = await axiosClient.put(`/admin/users/${userId}/roles`, { role, status: 'APPROVED' });
    return res.data;
  },
  blockUser: async (userId: string, isActive: boolean) => {
    const res = await axiosClient.put(`/admin/users/${userId}/status`, { isActive });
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
    const res = await axiosClient.put(`/admin/travelers/${appId}/approve`);
    return res.data;
  },
  rejectApplication: async (appId: string) => {
    const res = await axiosClient.put(`/admin/travelers/${appId}/reject`);
    return res.data;
  }
};
