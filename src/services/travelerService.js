import { apiClient } from './interceptor';

export const TravelerService = {
  getProfile: async () => {
    const { data } = await apiClient.get('/travelers/profile');
    return data;
  },
  createProfile: async (payload) => {
    const { data } = await apiClient.post('/travelers/profile', payload);
    return data;
  },
  updateProfile: async (payload) => {
    const { data } = await apiClient.put('/travelers/profile', payload);
    return data;
  },
  getReviews: async (travelerId) => {
    const { data } = await apiClient.get(`/travelers/${travelerId}/reviews`);
    return data;
  },
  getAvailableParcels: async () => {
    const { data } = await apiClient.get('/travelers/parcels/available');
    return data;
  },
  getMyParcels: async () => {
    const { data } = await apiClient.get('/travelers/my-parcels');
    return data;
  },
  acceptParcel: async (id) => {
    const { data } = await apiClient.post(`/travelers/parcels/${id}/accept`);
    return data;
  },
  apply: async (orderId, travelerId, appState, routeId) => {
    const order = appState?.orders?.find(o => String(o.id) === String(orderId) || String(o.dbId) === String(orderId));
    const targetDbId = order?.dbId || orderId;

    let data;
    if (routeId) {
      data = await TravelerService.applyForDelivery(orderId, { routeId });
    } else {
      data = await TravelerService.acceptParcel(targetDbId);
    }
    if (appState?.travelerAcceptOrder) {
      appState.travelerAcceptOrder(orderId, travelerId);
    } else if (appState?.acceptTraveler) {
      appState.acceptTraveler(orderId, travelerId);
    } else if (appState?.applyForOrder) {
      appState.applyForOrder(orderId, travelerId);
    }
    return { success: true, data };
  },
  createRoute: async (payload) => {
    const { data } = await apiClient.post('/traveler/routes', payload);
    return data;
  },
  getMatchingParcels: async (routeId) => {
    const { data } = await apiClient.get(`/traveler/routes/${routeId}/matching-parcels`);
    return data;
  },
  applyForDelivery: async (parcelId, payload) => {
    const { data } = await apiClient.post(`/traveler/parcels/${parcelId}/apply`, payload);
    return data;
  },
  updateTracking: async (id, payload) => {
    const { data } = await apiClient.post(`/travelers/parcels/${id}/tracking`, payload);
    return data;
  },
  confirmDelivery: async (id, payload) => {
    const { data } = await apiClient.post(`/travelers/parcels/${id}/delivery`, payload);
    return data;
  }
};
