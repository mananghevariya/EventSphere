const crypto = require('crypto');
const dns = require('dns').promises;
const User = require('../models/User');
const { generateToken } = require('../middleware/auth');
const { sendOtpEmail, sendPasswordResetEmail } = require('../services/emailService');

const INDIAN_PHONE_REGEX = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;
const STRICT_EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const hasValidMailDomain = async (email) => {
  const domain = email.split('@')[1]?.toLowerCase();
  if (!domain) return false;
  if (domain === 'eventsphere.com') return true;
  try {
    const records = await dns.resolveMx(domain);
    return Array.isArray(records) && records.length > 0;
  } catch {
    return false;
  }
};

const hashSecret = (val) => crypto.createHash('sha256').update(String(val)).digest('hex');

const isSeededDemoAccount = (email = '') => email.toLowerCase().endsWith('@eventsphere.com');

const getClientBaseUrl = (req) => {
  const origin = req.headers.origin;
  const configured = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((u) => u.trim().replace(/\/$/, ''))
    .filter(Boolean);
  if (origin && (configured.includes(origin.replace(/\/$/, '')) || origin.endsWith('.vercel.app'))) {
    return origin.replace(/\/$/, '');
  }
  return configured[0] || 'http://localhost:5173';
};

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
  isEmailVerified: user.isEmailVerified,
});

const issueAndSendOtp = async (user, purpose) => {
  const otp = String(crypto.randomInt(100000, 1000000));
  user.otpCodeHash = hashSecret(otp);
  user.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
  user.otpPurpose = purpose;
  await user.save();

  await sendOtpEmail({
    to: user.email,
    name: user.name,
    otp,
    purpose,
  });
};

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, organizationName } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ message: 'Name must be at least 2 characters' });
    }
    if (!email || !STRICT_EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }
    if (!(await hasValidMailDomain(email.trim()))) {
      return res.status(400).json({ message: 'Email domain does not appear valid. Please check for typos.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }
    if (phone && !INDIAN_PHONE_REGEX.test(phone.replace(/\s+/g, ''))) {
      return res.status(400).json({ message: 'Enter a valid 10-digit Indian mobile number (starts with 6–9)' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const safeRole = role === 'organizer' ? 'organizer' : 'user';

    let user = await User.findOne({ email: normalizedEmail });
    if (user && user.isEmailVerified) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    if (user && !user.isEmailVerified) {
      // Refresh unverified pending registration
      user.name = name.trim();
      user.password = password;
      user.role = safeRole;
      user.phone = phone || '';
      user.organizationName = safeRole === 'organizer' ? organizationName || `${name} Events` : '';
    } else {
      user = new User({
        name: name.trim(),
        email: normalizedEmail,
        password,
        role: safeRole,
        phone: phone || '',
        organizationName: safeRole === 'organizer' ? organizationName || `${name} Events` : '',
        isEmailVerified: isSeededDemoAccount(normalizedEmail),
      });
    }

    if (isSeededDemoAccount(normalizedEmail)) {
      await user.save();
      const token = generateToken(user._id);
      return res.status(201).json({ token, user: formatUser(user) });
    }

    await issueAndSendOtp(user, 'register');

    res.status(201).json({
      requiresOtp: true,
      email: user.email,
      purpose: 'register',
      message: `6-digit verification OTP sent to ${user.email}`,
    });
  } catch (error) {
    if (error.responseCode === 535 || error.code === 'EAUTH') {
      return res.status(502).json({
        message: 'Email service authentication failed (invalid SMTP username/App Password). Check server SMTP config.',
      });
    }
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated. Contact administrator.' });
    }

    if (isSeededDemoAccount(normalizedEmail)) {
      const token = generateToken(user._id);
      return res.json({ token, user: formatUser(user) });
    }

    await issueAndSendOtp(user, 'login');

    res.json({
      requiresOtp: true,
      email: user.email,
      purpose: 'login',
      message: `6-digit login OTP sent to ${user.email}`,
    });
  } catch (error) {
    if (error.responseCode === 535 || error.code === 'EAUTH') {
      return res.status(502).json({
        message: 'Email service authentication failed (invalid SMTP username/App Password). Check server SMTP config.',
      });
    }
    next(error);
  }
};

exports.verifyOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ message: 'Email and 6-digit OTP are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
      '+otpCodeHash +otpExpiresAt +otpPurpose'
    );
    if (!user || !user.otpCodeHash || !user.otpExpiresAt) {
      return res.status(400).json({ message: 'No active OTP found. Please request a new code.' });
    }

    if (user.otpExpiresAt.getTime() < Date.now()) {
      return res.status(400).json({ message: 'OTP has expired. Please request a new code.' });
    }

    if (hashSecret(String(otp).trim()) !== user.otpCodeHash) {
      return res.status(400).json({ message: 'Invalid OTP code. Please check and try again.' });
    }

    user.isEmailVerified = true;
    user.otpCodeHash = undefined;
    user.otpExpiresAt = undefined;
    user.otpPurpose = '';
    await user.save();

    const token = generateToken(user._id);
    res.json({
      token,
      user: formatUser(user),
      message: 'Email verified successfully!',
    });
  } catch (error) {
    next(error);
  }
};

exports.resendOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+otpPurpose');
    if (!user) {
      return res.status(404).json({ message: 'Account not found for this email' });
    }

    await issueAndSendOtp(user, user.otpPurpose || 'login');
    res.json({ message: `A new 6-digit OTP has been sent to ${user.email}` });
  } catch (error) {
    if (error.responseCode === 535 || error.code === 'EAUTH') {
      return res.status(502).json({
        message: 'Email service authentication failed (invalid SMTP username/App Password).',
      });
    }
    next(error);
  }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email || !STRICT_EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }
    if (!(await hasValidMailDomain(email.trim()))) {
      return res.status(400).json({ message: 'Email domain does not appear valid. Please check for typos.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(404).json({
        message: 'No registered account found with this email address.',
      });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordTokenHash = hashSecret(rawToken);
    user.resetPasswordExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    const resetUrl = `${getClientBaseUrl(req)}/reset-password?token=${rawToken}`;
    await sendPasswordResetEmail({
      to: user.email,
      name: user.name,
      resetUrl,
    });

    res.json({
      message: `Password reset link sent to ${user.email}. Check your inbox.`,
    });
  } catch (error) {
    if (error.responseCode === 535 || error.code === 'EAUTH') {
      return res.status(502).json({
        message: 'Email service authentication failed (invalid SMTP username/App Password).',
      });
    }
    next(error);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'Valid reset token and password (min 6 chars) are required' });
    }

    const user = await User.findOne({
      resetPasswordTokenHash: hashSecret(token.trim()),
      resetPasswordExpiresAt: { $gt: new Date() },
    }).select('+resetPasswordTokenHash +resetPasswordExpiresAt');

    if (!user) {
      return res.status(400).json({ message: 'Reset link is invalid or has expired. Please request a new one.' });
    }

    user.password = newPassword;
    user.isEmailVerified = true;
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpiresAt = undefined;
    await user.save();

    res.json({ message: 'Password reset successful! You can now sign in with your new password.' });
  } catch (error) {
    next(error);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate(
      'wishlist',
      'title startDate city bannerImage minPrice category'
    );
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
