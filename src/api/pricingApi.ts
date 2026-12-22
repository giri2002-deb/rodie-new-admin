import { axiosClient } from './axiosClient';

export interface CompanyPrice {
  id: number;
  pricePerKm: number;
  baseFare: number;
  currency: string;
  isActive: boolean;
}

export interface CompanyPriceRequest {
  pricePerKm: number;
  baseFare?: number;
  currency?: string;
}

export interface DistancePriceResponse {
  pickupLat: number;
  pickupLng: number;
  destinationLat: number;
  destinationLng: number;
  distanceKm: number;
  distanceText: string;
  pricePerKm: number;
  baseFare: number;
  totalPrice: number;
  currency: string;
}

export interface PriceCoordinates {
  pickupLat: number;
  pickupLng: number;
  destinationLat: number;
  destinationLng: number;
}

export const pricingApi = {
  getActivePrice: async (): Promise<CompanyPrice> => {
    const { data } = await axiosClient.get<CompanyPrice>('/pricing');
    return data;
  },

  calculate: async (coordinates: PriceCoordinates): Promise<DistancePriceResponse> => {
    const { data } = await axiosClient.get<DistancePriceResponse>('/pricing/calculate', {
      params: coordinates
    });
    return data;
  },

  getPriceHistory: async (): Promise<CompanyPrice[]> => {
    const { data } = await axiosClient.get<CompanyPrice[]>('/pricing/all');
    return data;
  },

  savePrice: async (payload: CompanyPriceRequest): Promise<CompanyPrice> => {
    const { data } = await axiosClient.post<CompanyPrice>('/pricing', payload);
    return data;
  }
};
