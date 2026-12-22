import { axiosClient } from './axiosClient';

const getCollection = (data: any): any[] => {
  if (Array.isArray(data)) return data;

  for (const key of ['content', 'items', 'data', 'results', 'users', 'admins']) {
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
    if (roles.includes('SUPER_ADMIN')) return 'SUPER_ADMIN';
    if (roles.includes('ADMIN')) return 'ADMIN';
    if (roles.includes('TRAVELER')) return 'TRAVELER';
    if (roles.includes('SENDER')) return 'SENDER';
    return roles[0];
  };

  return {
    ...record,
    id: record?.id ?? record?.userId ?? record?.user_id,
    name: record?.name ?? record?.username ?? record?.displayName,
    role: record?.role ?? getPrimaryRole(record?.roles),
    verified: record?.verified ?? (record?.verification?.email === 'verified' || record?.verification?.mobile === 'verified' || record?.verified === true),
    status: record?.status ?? (record?.isActive === false ? 'blocked' : 'active')
  };
};

const getAdminCollection = (data: any) => getCollection(data).map(normalizeAdminRecord);

export const superAdminApi = {
  getStats: async () => {
    const res = await axiosClient.get('/super-admin/stats');
    return res.data?.data || res.data;
  },
  getAdmins: async (page = 0, size = 20) => {
    const res = await axiosClient.get(`/super-admin/admins?page=${page}&size=${size}`);
    return { data: getAdminCollection(res.data), totalPages: res.data?.totalPages || 1, page: res.data?.number || 0 };
  },
  createAdmin: async (payload: any) => {
    const res = await axiosClient.post('/super-admin/admins', payload);
    return res.data;
  },
  getUsers: async (page = 0, size = 20) => {
    const res = await axiosClient.get(`/super-admin/users?page=${page}&size=${size}`);
    return { data: getAdminCollection(res.data), totalPages: res.data?.totalPages || 1, page: res.data?.number || 0 };
  },
  updateUserRole: async (userId: string, role: string) => {
    const res = await axiosClient.put(`/super-admin/users/${userId}/roles`, { role, status: 'APPROVED' });
    return res.data;
  },
  blockUser: async (userId: string, isActive: boolean) => {
    const res = await axiosClient.put(`/super-admin/users/${userId}/status`, { isActive });
    return res.data;
  }
};
