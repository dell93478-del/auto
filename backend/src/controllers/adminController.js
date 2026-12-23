const bookingService = require('../services/bookingService');
const messageService = require('../services/messageService');
const { successResponse, errorResponse } = require('../utils/responseHandler');

const handle = (fn) => async (req, res, next) => {
  try {
    const data = await fn(req);
    return data ? successResponse(res, data) : errorResponse(res, 'Not found', 404);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listBookings: handle(() => bookingService.getAllBookings()),
  setBookingStatus: handle((req) => bookingService.updateBookingStatus(req.params.id, req.user, req.body.status)),
  listMessages: handle(() => messageService.list()),
  setMessageHandled: handle((req) => messageService.setHandled(req.params.id, req.body.handled))
};
