import { apiClient } from './interceptor';

export const ParcelService = {
  create: async (payload) => {
    const { data } = await apiClient.post('/parcels', payload);
    return data;
  },
  getById: async (id) => {
    const { data } = await apiClient.get(`/parcels/${id}`);
    return data;
  },
  getMine: async () => {
    const { data } = await apiClient.get('/parcels');
    return data;
  },
  update: async (id, payload) => {
    const { data } = await apiClient.put(`/parcels/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await apiClient.delete(`/parcels/${id}`);
    return data;
  },
  verifyTraveler: async (id) => {
    const { data } = await apiClient.post(`/parcels/${id}/status`, null, {
      params: { status: 'SENDER_VERIFIED' }
    });
    return data;
  },
  verifyPickup: async (parcelId, otp) => {
    const { data } = await apiClient.post(`/parcels/${parcelId}/pickup/verify`, { otp });
    return data;
  },
  completeHandover: async (parcelId) => {
    const { data } = await apiClient.post(`/parcels/${parcelId}/handover`);
    return data;
  },
  verifyDelivery: async (parcelId, otp) => {
    const { data } = await apiClient.post(`/parcels/${parcelId}/delivery/verify`, { otp });
    return data;
  },
  completeParcel: async (parcelId) => {
    const { data } = await apiClient.post(`/parcels/${parcelId}/complete`);
    return data;
  },
  getDeliveryApplications: async (parcelId) => {
    const { data } = await apiClient.get(`/sender/parcels/${parcelId}/delivery-applications`);
    return data;
  },
  acceptApplication: async (parcelId, applicationId, accepted) => {
    const { data } = await apiClient.post(`/sender/parcels/${parcelId}/applications/${applicationId}/accept`, { accepted });
    return data;
  },
  getStatus: async (id) => {
    const { data } = await apiClient.get(`/parcels/${id}/status`);
    return data;
  },
  updateStatus: async (id, status, remarks) => {
    const { data } = await apiClient.post(`/parcels/${id}/status`, null, {
      params: { status, ...(remarks ? { remarks } : {}) }
    });
    return data;
  },
  getTracking: async (id) => {
    const { data } = await apiClient.get(`/parcels/${id}/tracking`);
    return data;
  },
  getHistory: async (id) => {
    const { data } = await apiClient.get(`/parcels/${id}/history`);
    return data;
  },
  reviewTraveler: async (id, payload) => {
    const { data } = await apiClient.post(`/parcels/${id}/review`, payload);
    return data;
  }
};
