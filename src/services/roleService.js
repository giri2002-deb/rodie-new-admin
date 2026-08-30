import { apiClient } from './interceptor';

export const RoleService = {
  getMine: async () => {
    const { data } = await apiClient.get('/users/me/roles');
    return data;
  },
  registerSender: async () => {
    const { data } = await apiClient.post('/users/me/roles/sender');
    return data;
  },
  registerTraveler: async () => {
    const { data } = await apiClient.post('/users/me/roles/traveler');
    return data;
  },
  removeTraveler: async () => {
    const { data } = await apiClient.delete('/users/me/roles/traveler');
    return data;
  }
};
