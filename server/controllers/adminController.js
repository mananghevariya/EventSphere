const User = require('../models/User');
const Event = require('../models/Event');
const Booking = require('../models/Booking');

exports.getDashboardStats = async (req, res, next) => {
  try {
    const [totalUsers, totalOrganizers, totalEvents, pendingEvents, totalBookings, revenueAgg, categoryStats] =
      await Promise.all([
        User.countDocuments({ role: 'user' }),
        User.countDocuments({ role: 'organizer' }),
        Event.countDocuments(),
        Event.countDocuments({ status: 'pending' }),
        Booking.countDocuments({ status: 'confirmed' }),
        Booking.aggregate([
          { $match: { status: 'confirmed', paymentStatus: 'paid' } },
          { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' }, totalTickets: { $sum: '$quantity' } } },
        ]),
        Event.aggregate([
          { $group: { _id: '$category', count: { $sum: 1 }, sold: { $sum: '$totalSold' } } },
          { $sort: { count: -1 } },
        ]),
      ]);

    res.json({
      stats: {
        totalUsers,
        totalOrganizers,
        totalEvents,
        pendingEvents,
        totalBookings,
        totalRevenue: revenueAgg[0]?.totalRevenue || 0,
        totalTickets: revenueAgg[0]?.totalTickets || 0,
      },
      categoryStats,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    next(error);
  }
};

exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot deactivate your own admin account' });
    }

    user.isActive = !user.isActive;
    await user.save();
    res.json({ user });
  } catch (error) {
    next(error);
  }
};

exports.getAllEventsAdmin = async (req, res, next) => {
  try {
    const events = await Event.find()
      .populate('organizer', 'name email organizationName')
      .sort({ createdAt: -1 });
    res.json({ events });
  } catch (error) {
    next(error);
  }
};

exports.updateEventStatus = async (req, res, next) => {
  try {
    const { status, isFeatured } = req.body;
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (status) event.status = status;
    if (typeof isFeatured === 'boolean') event.isFeatured = isFeatured;
    await event.save();

    res.json({ event });
  } catch (error) {
    next(error);
  }
};

exports.getAllBookingsAdmin = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('user', 'name email')
      .populate('event', 'title city startDate')
      .sort({ createdAt: -1 })
      .limit(100);
    res.json({ bookings });
  } catch (error) {
    next(error);
  }
};
