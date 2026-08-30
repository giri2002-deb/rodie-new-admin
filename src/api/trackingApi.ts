import { axiosClient } from './axiosClient';

export const trackingApi = {
  getTimeline: async (parcelId: string) => {
    const { data } = await axiosClient.get(`/tracking/parcel/${parcelId}`);
    return data;
  }
};
