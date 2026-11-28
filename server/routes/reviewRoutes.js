const express = require('express');
const router = express.Router();
const {
  getEventReviews,
  createOrUpdateReview,
  deleteReview,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

router.get('/:eventId', getEventReviews);
router.post('/:eventId', protect, createOrUpdateReview);
router.delete('/:id', protect, deleteReview);

module.exports = router;
