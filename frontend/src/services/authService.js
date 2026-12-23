import api from './api';

export const authService = {
  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    return data.data;
  },
  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    return data.data;
  },
  async forgotPassword(email) {
    const { data } = await api.post('/auth/forgot-password', { email });
    return data.data;
  },
  async resetPassword(payload) {
    await api.post('/auth/reset-password', payload);
  },
  async deleteAccount(password) {
    await api.delete('/users/me', { data: { password } });
  },
  async sendOtp() {
    const { data } = await api.post('/auth/send-otp');
    return data.data;
  },
  async verifyOtp(payload) {
    const { data } = await api.post('/auth/verify-otp', payload);
    return data.data;
  },
  async getMe() {
    const { data } = await api.get('/auth/me');
    return data.data;
  },
  async updateProfile(payload) {
    const { data } = await api.put('/users/profile', payload);
    return data.data;
  }
};
