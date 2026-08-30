import { axiosClient } from './axiosClient';

export const routeApi = {
  // POST /api/routes — { fromRegion, toRegion, travelDate, availableWeight }
  createRoute: async (payload: {
    fromRegion: string;
    toRegion: string;
    travelDate: string;
    availableWeight: number;
  }) => {
    const { data } = await axiosClient.post('/routes', payload);
    return data;
  },

  create: async (payload: {
    fromRegion: string;
    toRegion: string;
    travelDate: string;
    availableWeight: number;
  }) => {
    const { data } = await axiosClient.post('/routes', payload);
    return data;
  },

  // GET /api/routes/my
  getMyRoutes: async () => {
    const { data } = await axiosClient.get('/routes/my');
    return data;
  },

  // POST /api/delivery-applications — traveler applies via route
  applyForParcel: async (routeId: string, parcelId: string) => {
    const { data } = await axiosClient.post(`/delivery-applications`, { routeId, parcelId });
    return data;
  },
};
