import { axiosClient } from './axiosClient';

export const applicationApi = {
  // POST /api/delivery-applications  — traveler applies for a parcel
  apply: async (payload: { parcelId: string; routeId?: string; message?: string }) => {
    const { data } = await axiosClient.post('/delivery-applications', payload);
    return data;
  },

  // GET /api/delivery-applications/my  — traveler's own applications
  getMyApplications: async () => {
    const { data } = await axiosClient.get('/delivery-applications/my');
    return data;
  },

  // GET /api/parcels/{parcelId}/applications  — sender views applicants for their parcel
  getParcelApplications: async (parcelId: string) => {
    const { data } = await axiosClient.get(`/parcels/${parcelId}/applications`);
    return data;
  },

  // PUT /api/delivery-applications/{applicationId}/accept
  accept: async (applicationId: string) => {
    const { data } = await axiosClient.put(`/delivery-applications/${applicationId}/accept`);
    return data;
  },

  // PUT /api/delivery-applications/{applicationId}/reject
  reject: async (applicationId: string) => {
    const { data } = await axiosClient.put(`/delivery-applications/${applicationId}/reject`);
    return data;
  },
};
