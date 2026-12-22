import { axiosClient } from './axiosClient';
import { TravelerVerification } from '../types';

export interface TravelerVerificationRequest {
  fullName: string;
  phone: string;
  governmentIdType: string;
  governmentIdNumber: string;
  governmentIdUrl: string;
  selfieUrl: string;
  vehicleType: string;
  vehicleNumber: string;
  drivingLicenseNumber: string;
  drivingLicenseUrl: string;
  address: string;
  documents: Array<{
    documentType: string;
    documentNumber: string;
    documentUrl: string;
  }>;
}

export const verificationApi = {
  getMine: async (): Promise<TravelerVerification> => {
    const { data } = await axiosClient.get('/verifications/me');
    return data?.data ?? data;
  },

  submit: async (payload: TravelerVerificationRequest): Promise<TravelerVerification> => {
    const { data } = await axiosClient.post('/verifications/submit', payload);
    return data?.data ?? data;
  }
};
