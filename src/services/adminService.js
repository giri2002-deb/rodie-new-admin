import { apiClient } from './interceptor';

export const AdminService = {
  getUsers: async () => {
    const { data } = await apiClient.get('/admin/users');
    return data;
  },
  getUser: async (id) => {
    const { data } = await apiClient.get(`/admin/users/${id}`);
    return data;
  },
  getTravelers: async () => {
    const { data } = await apiClient.get('/admin/travelers');
    return data;
  },
  getParcels: async () => {
    const { data } = await apiClient.get('/admin/parcels');
    return data;
  },
  getStats: async (appState) => {
    try {
      const [users, parcels] = await Promise.all([
        AdminService.getUsers(),
        AdminService.getParcels()
      ]);
      return {
        totalUsers: users?.length || 0,
        travelers: (users || []).filter(user => user.roles?.some(role =>
          String(role.name || role).includes('TRAVELER'))).length,
        senders: (users || []).filter(user => user.roles?.some(role =>
          String(role.name || role).includes('SENDER'))).length,
        totalOrders: parcels?.length || 0,
        completed: (parcels || []).filter(parcel => parcel.status === 'DELIVERED').length,
        activeDeliveries: (parcels || []).filter(parcel =>
          ['MATCHED', 'ACCEPTED', 'VERIFIED', 'PICKED_UP', 'IN_TRANSIT'].includes(parcel.status)).length,
        revenue: (parcels || []).reduce((sum, parcel) => sum + (parcel.price || 0), 0),
        pendingApps: (parcels || []).filter(parcel => parcel.status === 'PAID').length
      };
    } catch (error) {
      if (error.response || !appState) throw error;
      return {
        totalUsers: appState.users.length,
        travelers: appState.users.filter(user => user.role === 'TRAVELER').length,
        senders: appState.users.filter(user => user.role === 'SENDER').length,
        totalOrders: appState.orders.length,
        completed: appState.orders.filter(order => order.status === 'DELIVERED').length,
        activeDeliveries: appState.orders.filter(order =>
          ['MATCHED', 'ACCEPTED', 'VERIFIED', 'PICKED_UP', 'IN_TRANSIT'].includes(order.status)).length,
        revenue: appState.orders.reduce((sum, order) => sum + (order.priceDetails?.total || 0), 0),
        pendingApps: appState.orders.filter(order => order.status === 'PAID').length
      };
    }
  },
  updateUserStatus: async (id, isActive) => {
    const { data } = await apiClient.put(`/admin/users/${id}/status`, { isActive });
    return data;
  },
  toggleUserVerification: async (id, appState) => {
    const user = appState?.users.find(item => String(item.id) === String(id));
    if (user && appState.toggleUserVerification) appState.toggleUserVerification(id);
    return AdminService.updateUserStatus(id, user ? !user.verified : true);
  },
  blockUser: async (id, appState) => {
    if (appState?.blockUser) appState.blockUser(id);
    return AdminService.updateUserStatus(id, false);
  },
  deleteUser: async (id, appState) => {
    if (appState?.deleteUser) appState.deleteUser(id);
    return { success: true };
  },
  updateOrderStatus: async (id, status, appState) => {
    const { data } = await apiClient.post(`/parcels/${id}/status`, null, {
      params: { status }
    });
    if (appState?.updateOrderStatusAdmin) appState.updateOrderStatusAdmin(id, status);
    return data;
  },
  createRegion: async (payload) => {
    const { data } = await apiClient.post('/admin/regions', payload);
    return data;
  },
  updateRegion: async (id, payload) => {
    const { data } = await apiClient.put(`/admin/regions/${id}`, payload);
    return data;
  },
  createAgency: async (payload) => {
    const { data } = await apiClient.post('/admin/agencies', payload);
    return data;
  }
};
