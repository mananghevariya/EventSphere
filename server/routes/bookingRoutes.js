const express = require('express');
const router = express.Router();
const {
  createOrder,
  verifyAndConfirmBooking,
  getMyBookings,
  downloadTicketPdf,
  cancelBooking,
  verifyQrCheckIn,
  getOrganizerBookings,
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

router.post('/create-order', protect, createOrder);
router.post('/confirm', protect, verifyAndConfirmBooking);
router.get('/my-bookings', protect, getMyBookings);
router.get('/organizer', protect, authorize('organizer', 'admin'), getOrganizerBookings);
router.post('/check-in', protect, authorize('organizer', 'admin'), verifyQrCheckIn);
router.get('/:id/pdf', protect, downloadTicketPdf);
router.put('/:id/cancel', protect, cancelBooking);

module.exports = router;
