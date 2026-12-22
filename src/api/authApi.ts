import { axiosClient } from './axiosClient';

export const authApi = {
  googleLogin: async (payload: { idToken?: string; accessToken?: string; roleId?: number }) => {
    const { data } = await axiosClient.post('/auth/google', payload);
    return data;
  },

  selectRole: async (roleId: 1 | 2) => {
    const { data } = await axiosClient.post('/auth/select-role', { roleId });
    return data;
  },

  login: async (emailOrMobile: string, password: string) => {
    const { data } = await axiosClient.post('/auth/login', { emailOrMobile, password });
    return data;
  },

  signup: async (payload: { name: string; email: string; phone: string; password: string; roleId: number }) => {
    const { data } = await axiosClient.post('/auth/signup', payload);
    return data;
  },

  sendOtp: async (emailOrMobile: string) => {
    const { data } = await axiosClient.post('/auth/send-otp', null, {
      params: { emailOrMobile }
    });
    return data;
  },

  verifyOtp: async (emailOrMobile: string, otp: string) => {
    const { data } = await axiosClient.post('/auth/verify-otp', null, {
      params: { emailOrMobile, otp }
    });
    return data;
  },

  forgotPassword: async (emailOrMobile: string) => {
    const { data } = await axiosClient.post('/auth/forgot-password', null, {
      params: { emailOrMobile }
    });
    return data;
  },

  resetPassword: async (payload: { emailOrMobile: string; newPassword: string }) => {
    const { data } = await axiosClient.post('/auth/reset-password', payload);
    return data;
  },

  changePassword: async (payload: { emailOrMobile: string; newPassword: string }) => {
    const { data } = await axiosClient.post('/auth/change-password', payload);
    return data;
  },

  getCurrentUser: async () => {
    const { data } = await axiosClient.get('/auth/me');
    return data;
  }
};
