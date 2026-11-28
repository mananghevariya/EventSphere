const express = require('express');
const router = express.Router();
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getOrganizerEvents,
} = require('../controllers/eventController');
const { protect, optionalAuth, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', getEvents);
router.get('/organizer/my-events', protect, authorize('organizer', 'admin'), getOrganizerEvents);
router.get('/:id', optionalAuth, getEventById);
router.post('/', protect, authorize('organizer', 'admin'), upload.single('bannerImage'), createEvent);
router.put('/:id', protect, authorize('organizer', 'admin'), upload.single('bannerImage'), updateEvent);
router.delete('/:id', protect, authorize('organizer', 'admin'), deleteEvent);

module.exports = router;
