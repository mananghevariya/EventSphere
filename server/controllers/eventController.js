const Event = require('../models/Event');
const { uploadEventImage } = require('../services/cloudinaryService');

exports.getEvents = async (req, res, next) => {
  try {
    const { search, category, city, minPrice, maxPrice, sort = 'upcoming', featured } = req.query;

    const query = { status: 'approved' };

    if (category && category !== 'All') {
      query.category = category;
    }
    if (city && city !== 'All') {
      query.city = new RegExp(`^${city}$`, 'i');
    }
    if (featured === 'true') {
      query.isFeatured = true;
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      query.minPrice = {};
      if (minPrice !== undefined && minPrice !== '') query.minPrice.$gte = Number(minPrice);
      if (maxPrice !== undefined && maxPrice !== '') query.minPrice.$lte = Number(maxPrice);
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ title: regex }, { subtitle: regex }, { city: regex }, { venue: regex }, { tags: regex }];
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'upcoming') sortObj = { startDate: 1 };
    if (sort === 'popular') sortObj = { totalSold: -1, averageRating: -1 };
    if (sort === 'price_asc') sortObj = { minPrice: 1 };
    if (sort === 'price_desc') sortObj = { minPrice: -1 };
    if (sort === 'newest') sortObj = { createdAt: -1 };

    const events = await Event.find(query)
      .populate('organizer', 'name organizationName')
      .sort(sortObj);

    const cities = await Event.distinct('city', { status: 'approved' });

    res.json({ events, cities });
  } catch (error) {
    next(error);
  }
};

exports.getEventById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const event = await Event.findOne(isObjectId ? { _id: id } : { slug: id }).populate(
      'organizer',
      'name organizationName email'
    );

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (
      event.status !== 'approved' &&
      (!req.user || (req.user.role !== 'admin' && event.organizer._id.toString() !== req.user._id.toString()))
    ) {
      return res.status(403).json({ message: 'Event is not publicly available' });
    }

    res.json({ event });
  } catch (error) {
    next(error);
  }
};

exports.createEvent = async (req, res, next) => {
  try {
    const payload = { ...req.body };

    if (typeof payload.ticketTiers === 'string') {
      payload.ticketTiers = JSON.parse(payload.ticketTiers);
    }
    if (typeof payload.highlights === 'string') {
      payload.highlights = JSON.parse(payload.highlights);
    }
    if (typeof payload.schedule === 'string') {
      payload.schedule = JSON.parse(payload.schedule);
    }
    if (typeof payload.tags === 'string') {
      payload.tags = JSON.parse(payload.tags);
    }

    if (!payload.title || String(payload.title).trim().length < 5) {
      return res.status(400).json({ message: 'Event title must be at least 5 characters' });
    }
    if (!payload.description || String(payload.description).trim().length < 20) {
      return res.status(400).json({ message: 'Event description must be at least 20 characters' });
    }
    if (!payload.city || !payload.venue || !payload.startDate) {
      return res.status(400).json({ message: 'City, venue, and start date are required' });
    }
    if (!Array.isArray(payload.ticketTiers) || payload.ticketTiers.length === 0) {
      return res.status(400).json({ message: 'At least one ticket tier is required' });
    }

    if (req.file) {
      payload.bannerImage = await uploadEventImage(req.file);
    } else if (!payload.bannerImage || !String(payload.bannerImage).trim()) {
      delete payload.bannerImage;
    }

    payload.organizer = req.user._id;
    // Publish immediately so newly created events are visible on Home & Explore; Admin can moderate/reject anytime
    payload.status = 'approved';

    const event = await Event.create(payload);
    res.status(201).json({ event, message: 'Event published! It is now live on EventSphere.' });
  } catch (error) {
    next(error);
  }
};

exports.updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (req.user.role !== 'admin' && event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this event' });
    }

    const updates = { ...req.body };
    ['ticketTiers', 'highlights', 'schedule', 'tags'].forEach((key) => {
      if (typeof updates[key] === 'string') {
        updates[key] = JSON.parse(updates[key]);
      }
    });

    if (req.file) {
      updates.bannerImage = await uploadEventImage(req.file);
    }

    Object.assign(event, updates);
    await event.save();

    res.json({ event, message: 'Event updated successfully' });
  } catch (error) {
    next(error);
  }
};

exports.deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (req.user.role !== 'admin' && event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this event' });
    }

    await event.deleteOne();
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    next(error);
  }
};

exports.getOrganizerEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ organizer: req.user._id }).sort({ createdAt: -1 });
    res.json({ events });
  } catch (error) {
    next(error);
  }
};
