import { axiosClient } from './axiosClient';
import { CreateParcelRequest } from '../types';

export interface ParcelSearchParams {
  from?: string;
  to?: string;
  fromLat?: number;
  fromLng?: number;
  toLat?: number;
  toLng?: number;
  location?: string;
  lat?: number;
  lng?: number;
  radiusKm?: number;
}

export const parcelApi = {
  create: async (payload: CreateParcelRequest) => {
    const requestPayload = {
      ...payload,
      title: payload.title,
      size: payload.size || payload.packageType,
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

  // GET /api/parcels/matching - parcels matching traveler's routes
  getMatchingParcels: async () => {
    const { data } = await axiosClient.get('/parcels/matching');
    return data;
  },

  // GET /api/parcels/search?from=Salem&to=Chennai
  search: async (
    fromRegion: string,
    toRegion: string,
    radiusKm = 50,
    coordinates?: { fromLat?: number; fromLng?: number; toLat?: number; toLng?: number }
  ) => {
    const { data } = await axiosClient.get('/parcels/search', {
      params: {
        from: fromRegion,
        to: toRegion,
        radiusKm,
        ...coordinates
      }
    });
    return data;
  },

  searchRoute: async (params: ParcelSearchParams) => {
    const { data } = await axiosClient.post('/parcels/search/route', {
      fromLocation: params.from,
      toLocation: params.to,
      fromLatitude: params.fromLat,
      fromLongitude: params.fromLng,
      toLatitude: params.toLat,
      toLongitude: params.toLng,
      corridorRadiusKm: params.radiusKm
    });
    return data;
  },

  searchNearby: async (params: ParcelSearchParams) => {
    const { data } = await axiosClient.get('/parcels/search/geo', { params });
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
    const { data } = await axiosClient.post(`/payments/parcel/${_parcelId}`, _payload);
    return data;
  },

  submitReview: async (parcelId: string, payload: { rating: number; comment: string }) => {
    const { data } = await axiosClient.post(`/parcels/${parcelId}/rating`, payload);
    return data;
  },

  getRating: async (parcelId: string) => {
    const { data } = await axiosClient.get(`/parcels/${parcelId}/rating`);
    return data;
  },
};
