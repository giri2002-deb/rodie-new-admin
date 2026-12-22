import { axiosClient } from './axiosClient';

export const userApi = {
  getProfile: async (userId: string) => {
    const { data } = await axiosClient.get(`/users/${userId}/profile`);
    return data;
  },

  registerAsSender: async () => {
    const { data } = await axiosClient.post('/users/roles/apply?role=SENDER');
    return data;
  },

  registerAsTraveler: async () => {
    const { data } = await axiosClient.post('/users/roles/apply?role=TRAVELER');
    return data;
  },

  removeTravelerRole: async () => {
    const { data } = await axiosClient.delete('/users/me/roles/traveler');
    return data;
  },

  updateProfileImage: async (imageUrl: string) => {
    const { data } = await axiosClient.put('/users/profile-image', { imageurl: imageUrl });
    return data;
  },

  updateDetails: async (payload: {
    userId: number | string;
    username?: string;
    email?: string;
    mobile?: string;
    base_location?: string;
    displayName?: string;
    photoURL?: string;
  }) => {
    const { data } = await axiosClient.put('/users/update', payload);
    return data;
  }
};
