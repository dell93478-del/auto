import api from './api';

export const bookingService = {
  async createBooking(payload) {
    const { data } = await api.post('/bookings', payload);
    return data.data;
  },
  async getMyBookings() {
    const { data } = await api.get('/bookings/my');
    return data.data;
  },
  async cancelBooking(id) {
    const { data } = await api.patch(`/bookings/${id}/cancel`);
    return data.data;
  },
  async getFavourites() {
    const { data } = await api.get('/favourites');
    return data.data;
  },
  async toggleFavourite(carId) {
    const { data } = await api.post('/favourites/toggle', { carId });
    return data.data;
  }
};
