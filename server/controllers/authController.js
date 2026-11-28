const User = require('../models/User');
const { generateToken } = require('../middleware/auth');

const INDIAN_PHONE_REGEX = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;

const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  organizationName: user.organizationName,
  avatar: user.avatar,
  wishlist: user.wishlist || [],
  isActive: user.isActive,
});

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, organizationName } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ message: 'Name must be at least 2 characters' });
    }
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }
    if (phone && !INDIAN_PHONE_REGEX.test(phone.replace(/\s+/g, ''))) {
      return res.status(400).json({ message: 'Enter a valid 10-digit Indian mobile number (starts with 6–9)' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    // Public signup allows 'user' or 'organizer'; 'admin' accounts are seeded or promoted by admin
    const safeRole = role === 'organizer' ? 'organizer' : 'user';

    const user = await User.create({
      name,
      email,
      password,
      role: safeRole,
      phone: phone || '',
      organizationName: safeRole === 'organizer' ? organizationName || `${name} Events` : '',
    });

    const token = generateToken(user._id);
    res.status(201).json({
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated. Contact administrator.' });
    }

    const token = generateToken(user._id);
    res.json({
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist', 'title startDate city bannerImage minPrice category');
    res.json({ user });
  } catch (error) {
    next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone, organizationName } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (name !== undefined && name.trim().length < 2) {
      return res.status(400).json({ message: 'Name must be at least 2 characters' });
    }
    if (phone && !INDIAN_PHONE_REGEX.test(phone.replace(/\s+/g, ''))) {
      return res.status(400).json({ message: 'Enter a valid 10-digit Indian mobile number (starts with 6–9)' });
    }

    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (organizationName !== undefined && user.role === 'organizer') {
      user.organizationName = organizationName.trim();
    }

    await user.save();
    res.json({ user: formatUser(user) });
  } catch (error) {
    next(error);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'Valid current password and new password (min 6 chars) required' });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user || !(await user.matchPassword(currentPassword))) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    next(error);
  }
};

exports.toggleWishlist = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const exists = user.wishlist.some((id) => id.toString() === eventId);
    if (exists) {
      user.wishlist = user.wishlist.filter((id) => id.toString() !== eventId);
    } else {
      user.wishlist.push(eventId);
    }

    await user.save();
    res.json({
      wishlisted: !exists,
      wishlist: user.wishlist,
    });
  } catch (error) {
    next(error);
  }
};

exports.getWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'wishlist',
      populate: { path: 'organizer', select: 'name organizationName' },
    });
    res.json({ events: user?.wishlist || [] });
  } catch (error) {
    next(error);
  }
};
