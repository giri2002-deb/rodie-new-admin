import { axiosClient } from './axiosClient';

export const receiverApi = {
  getParcels: async () => {
    const { data } = await axiosClient.get('/receiver/parcels');
    return data;
  }
};
