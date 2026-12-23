const bookingService = require('../services/bookingService');
const { successResponse, errorResponse } = require('../utils/responseHandler');

async function createBooking(req, res, next) {
  try {
    // Only these fields may come from the request; the owner is always the signed-in user.
    const { carId, bookingType, scheduledDate, showroomCity, selectedColor, notes } = req.body;
    const booking = await bookingService.createBooking({
      userId: req.user.id,
      carId,
      bookingType,
      scheduledDate,
      showroomCity,
      selectedColor,
      notes
    });
    return successResponse(res, booking, 'Booking confirmed', 201);
  } catch (err) {
    next(err);
  }
}

async function getMyBookings(req, res, next) {
  try {
    const bookings = await bookingService.getUserBookings(req.user.id);
    return successResponse(res, bookings, 'User bookings retrieved');
  } catch (err) {
    next(err);
  }
}

async function cancelBooking(req, res, next) {
  try {
    const booking = await bookingService.updateBookingStatus(
      req.params.id,
      req.user.id,
      'CANCELLED',
      req.user.role === 'ADMIN'
    );
    if (!booking) return errorResponse(res, 'Booking not found', 404);
    return successResponse(res, booking, 'Booking cancelled');
  } catch (err) {
    next(err);
  }
}

module.exports = { createBooking, getMyBookings, cancelBooking };
