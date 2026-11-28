const Review = require('../models/Review');
const Event = require('../models/Event');

const recalculateEventRating = async (eventId) => {
  const stats = await Review.aggregate([
    { $match: { event: eventId } },
    {
      $group: {
        _id: '$event',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  const averageRating = stats[0] ? Math.round(stats[0].avgRating * 10) / 10 : 0;
  const reviewCount = stats[0] ? stats[0].count : 0;

  await Event.findByIdAndUpdate(eventId, { averageRating, reviewCount });
};

exports.getEventReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ event: req.params.eventId })
      .populate('user', 'name role')
      .sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (error) {
    next(error);
  }
};

exports.createOrUpdateReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const { eventId } = req.params;

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const review = await Review.findOneAndUpdate(
      { event: eventId, user: req.user._id },
      { rating: Number(rating), comment },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).populate('user', 'name role');

    await recalculateEventRating(event._id);
    res.status(201).json({ review });
  } catch (error) {
    next(error);
  }
};

exports.deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });

    if (req.user.role !== 'admin' && review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this review' });
    }

    const eventId = review.event;
    await review.deleteOne();
    await recalculateEventRating(eventId);
    res.json({ message: 'Review removed' });
  } catch (error) {
    next(error);
  }
};
