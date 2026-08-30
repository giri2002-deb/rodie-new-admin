import { apiClient } from './interceptor';

// User Login & Forgot Password
export const AuthService = {
  login: async (emailOrMobile, password) => {
    const { data } = await apiClient.post('/auth/login', {
      emailOrMobile,
      password
    });

    const token = data.token || data.accessToken || data.access_token;
    if (!token) {
      throw new Error('Login response did not include an access token.');
    }
    localStorage.setItem('roadie_token', token);
    return data;
  },

  sendForgotPasswordOtp: async (emailOrMobile) => {
    const identifier = emailOrMobile.trim();
    // OpenAPI spec: POST /api/auth/forgot-password?emailOrMobile=...
    const { data } = await apiClient.post('/auth/forgot-password', null, {
      params: { emailOrMobile: identifier }
    });
    return data;
  },

  verifyForgotPasswordOtp: async (emailOrMobile, otp) => {
    const identifier = emailOrMobile.trim();
    // OpenAPI spec: POST /api/auth/verify-otp?emailOrMobile=...&otp=...
    const { data } = await apiClient.post('/auth/verify-otp', null, {
      params: {
        emailOrMobile: identifier,
        otp: otp
      }
    });
    return data;
  },

  resetPassword: async (emailOrMobile, otp, newPassword) => {
    const identifier = emailOrMobile.trim();
    // OpenAPI spec: POST /api/auth/reset-password with ForgotPasswordResetRequest body
    const { data } = await apiClient.post('/auth/reset-password', {
      emailOrMobile: identifier,
      otp,
      newPassword
    });
    return data;
  }
};

// User Signup & Verification OTPs
export const signupService = {
  signup: async ({ name, displayName, email, mobile, phone, password }) => {
    // OpenAPI spec: SignupRequest body requires name, email, phone, password
    const { data } = await apiClient.post('/auth/signup', {
      name: name || displayName,
      email,
      phone: phone || mobile,
      password
    });
    return data;
  },

  mobilenumbersendotp: async (mobile) => {
    // OpenAPI spec: POST /api/auth/send-otp?emailOrMobile=...
    const { data } = await apiClient.post('/auth/send-otp', null, {
      params: { emailOrMobile: mobile.trim() }
    });
    return data;
  },

  mobilenumberverifyotp: async (mobile, otp) => {
    // OpenAPI spec: POST /api/auth/verify-otp?emailOrMobile=...&otp=...
    const { data } = await apiClient.post('/auth/verify-otp', null, {
      params: {
        emailOrMobile: mobile.trim(),
        otp: otp.trim()
      }
    });
    return data;
  },

  emailsendotp: async (email) => {
    // OpenAPI spec: POST /api/auth/send-otp?emailOrMobile=...
    const { data } = await apiClient.post('/auth/send-otp', null, {
      params: { emailOrMobile: email.trim() }
    });
    return data;
  },

  emailverifyotp: async (email, otp) => {
    // OpenAPI spec: POST /api/auth/verify-otp?emailOrMobile=...&otp=...
    const { data } = await apiClient.post('/auth/verify-otp', null, {
      params: {
        emailOrMobile: email.trim(),
        otp: otp.trim()
      }
    });
    return data;
  },

  // Fallback signature compatibility
  emilverifyotp: async (email, otp) => signupService.emailverifyotp(email, otp)
};
