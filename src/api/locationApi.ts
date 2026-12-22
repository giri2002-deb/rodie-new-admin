import { axiosClient } from './axiosClient';

export interface LocationResult {
  name: string;
  displayName: string;
  latitude: number;
  longitude: number;
  city: string;
  state: string;
  country: string;
  postcode: string;
}

export const locationApi = {
  searchLocations: async (query: string, limit = 5): Promise<LocationResult[]> => {
    const { data } = await axiosClient.get<LocationResult[]>('/locations/search', {
      params: { query, limit }
    });
    return data;
  },

  reverseGeocode: async (lat: number, lng: number) => {
    const { data } = await axiosClient.get('/locations/reverse', {
      params: { lat, lng }
    });
    return data;
  }
};
