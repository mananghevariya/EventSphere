const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllUsers,
  toggleUserStatus,
  getAllEventsAdmin,
  updateEventStatus,
  getAllBookingsAdmin,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/users/:id/toggle', toggleUserStatus);
router.get('/events', getAllEventsAdmin);
router.put('/events/:id/status', updateEventStatus);
router.get('/bookings', getAllBookingsAdmin);

module.exports = router;
