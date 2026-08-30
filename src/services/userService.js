import { apiClient } from './interceptor';

const mapUser = (user = {}) => ({
  ...user,
  id: user.id || user.user_id,
  name: user.name || user.displayName,
  email: user.email,
  mobile: user.mobile || user.phoneNumber || user.phone,
  address: user.address,
  profileImage: user.profileImage || user.profileImageUrl || user.photoURL || user.imageurl
});

export const UserService = {
  getDetails: async (userId) => {
    const { data } = await apiClient.get('/users/detail', {
      params: { userId }
    });
    return { ...data, user: mapUser(data.user || data.profile || data) };
  },

  updateProfile: async (profileData, appState) => {
    // Map to UserUpdateRequest schema
    const payload = {
      userId: profileData.userId || profileData.id,
      username: profileData.username || profileData.name,
      displayName: profileData.displayName || profileData.name,
      mobile: profileData.mobile || profileData.phone,
      email: profileData.email,
      photoURL: profileData.photoURL || profileData.profileImage
    };
    
    const { data } = await apiClient.put('/users/update', payload);
    if (appState && appState.updateProfile) {
      appState.updateProfile(mapUser(data.user || data.profile || data || profileData));
    }
    return data;
  },

  updateProfileImage: async (userId, imageUrl, appState) => {
    // OpenAPI spec: UpdateProfileImageRequest requires "imageurl" (lowercase)
    const { data } = await apiClient.put('/users/profile-image', {
      imageurl: imageUrl
    });
    if (appState && appState.updateProfile) {
      appState.updateProfile(mapUser(data.user || data.profile || data || { profileImage: imageUrl }));
    }
    return data;
  },

  sendEmailOtp: async (email) => {
    // OpenAPI spec: POST /api/auth/send-otp?emailOrMobile=...
    const { data } = await apiClient.post('/auth/send-otp', null, {
      params: { emailOrMobile: email.trim() }
    });
    return data;
  },

  verifyEmailOtp: async (email, otp) => {
    // OpenAPI spec: POST /api/auth/verify-otp?emailOrMobile=...&otp=...
    const { data } = await apiClient.post('/auth/verify-otp', null, {
      params: { emailOrMobile: email.trim(), otp: otp.trim() }
    });
    return data;
  },

  sendMobileOtp: async (mobile) => {
    // OpenAPI spec: POST /api/auth/send-otp?emailOrMobile=...
    const { data } = await apiClient.post('/auth/send-otp', null, {
      params: { emailOrMobile: mobile.trim() }
    });
    return data;
  },

  verifyMobileOtp: async (mobile, otp) => {
    // OpenAPI spec: POST /api/auth/verify-otp?emailOrMobile=...&otp=...
    const { data } = await apiClient.post('/auth/verify-otp', null, {
      params: { emailOrMobile: mobile.trim(), otp: otp.trim() }
    });
    return data;
  },

  getVerificationStatus: async (userId, appState) => {
    const user = appState.users.find(item => item.id === userId);
    return {
      success: true,
      verifications: {
        mobile: user ? user.verified : false,
        email: user ? user.verified : false,
        govId: user ? user.verified : false,
        bankAccount: user ? user.verified : false
      }
    };
  }
};
