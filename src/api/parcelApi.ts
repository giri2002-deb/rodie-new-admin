import { axiosClient } from './axiosClient';

export const parcelApi = {
  create: async (payload: any) => {
    const requestPayload = {
      ...payload,
      pickupLocation: payload.pickupLocation || payload.pickupAddress,
      deliveryLocation: payload.deliveryLocation || payload.deliveryAddress,
      parcelType: payload.parcelType || payload.packageType
    };
    const { data } = await axiosClient.post('/parcels', requestPayload);
    return data;
  },

  publish: async (parcelId: string) => {
    const { data } = await axiosClient.post(`/parcels/${parcelId}/publish`);
    return data;
  },

  // GET /api/parcels/my  — sender's own parcels
  getMine: async () => {
    const { data } = await axiosClient.get('/parcels/my');
    return data;
  },

  getMyParcels: async () => {
    const { data } = await axiosClient.get('/parcels/my');
    return data;
  },

  // GET /api/parcels/available - all available parcels for travelers
  getAvailableParcels: async () => {
    const { data } = await axiosClient.get('/parcels/available');
    return data;
  },

  // GET /api/parcels/search?from=Salem&to=Chennai
  search: async (fromRegion: string, toRegion: string) => {
    const { data } = await axiosClient.get('/parcels/search', {
      params: { from: fromRegion, to: toRegion }
    });
    return data;
  },

  // GET /api/parcels/{parcelId}
  getDetails: async (parcelId: string) => {
    const { data } = await axiosClient.get(`/parcels/${parcelId}`);
    return data;
  },

  // GET /api/parcels/{parcelId}/applications  (sender views traveler applicants)
  getApplications: async (parcelId: string) => {
    const { data } = await axiosClient.get(`/parcels/${parcelId}/applications`);
    return data;
  },

  // PUT /api/delivery-applications/{applicationId}/accept
  acceptTraveler: async (_parcelId: string, applicationId: string) => {
    const { data } = await axiosClient.put(`/delivery-applications/${applicationId}/accept`);
    return data;
  },

  // PUT /api/delivery-applications/{applicationId}/reject
  rejectTraveler: async (_parcelId: string, applicationId: string) => {
    const { data } = await axiosClient.put(`/delivery-applications/${applicationId}/reject`);
    return data;
  },

  // PUT /api/parcels/{parcelId}/cancel
  cancel: async (parcelId: string) => {
    const { data } = await axiosClient.put(`/parcels/${parcelId}/cancel`);
    return data;
  },

  // Stub — backend has no payment endpoint yet; skip gracefully
  pay: async (_parcelId: string, _payload: { amount: number; paymentMethod: string }) => {
    // Payment is handled in-app; just return success
    return { success: true };
  },
};
