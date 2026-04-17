const User = require('../models/User');
const { generateTokens, verifyRefreshToken } = require('../utils/jwt');

const register = async (req, res, next) => {
  try {
    const { name, email, phone, password, role, collegeId } = req.body;

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ error: 'Email already registered' });

    const referralCode = `CE${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    const user = await User.create({ name, email, phone, password, role: role || 'student', collegeId, referralCode, isVerified: true });

    const { accessToken, refreshToken } = generateTokens(user._id);
    user.refreshToken = refreshToken;
    await user.save();

    res.status(201).json({ success: true, token: accessToken, refreshToken, user });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    if (!user.isActive) return res.status(401).json({ error: 'Account is deactivated' });

    const { accessToken, refreshToken } = generateTokens(user._id);
    user.refreshToken = refreshToken;
    await user.save();

    res.json({ success: true, token: accessToken, refreshToken, user });
  } catch (err) {
    next(err);
  }
};

const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken: token } = req.body;
    if (!token) return res.status(401).json({ error: 'Refresh token required' });

    const decoded = verifyRefreshToken(token);
    const user = await User.findById(decoded.id);
    if (!user || user.refreshToken !== token) {
      return res.status(401).json({ error: 'Invalid refresh token' });
    }

    const tokens = generateTokens(user._id);
    user.refreshToken = tokens.refreshToken;
    await user.save();

    res.json({ success: true, ...tokens });
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

const logout = async (req, res) => {
  req.user.refreshToken = null;
  await req.user.save();
  res.json({ success: true, message: 'Logged out successfully' });
};

// Mock OTP (in production, use SMS service)
const sendOTP = async (req, res, next) => {
  try {
    const { phone } = req.body;
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    let user = await User.findOne({ phone });
    if (!user) {
      user = await User.create({ phone, name: 'User', email: `${phone}@campus.edu`, role: 'student', isVerified: false });
    }
    user.otp = otp;
    user.otpExpiry = otpExpiry;
    await user.save();

    // In production: send OTP via SMS
    console.log(`OTP for ${phone}: ${otp}`);
    res.json({ success: true, message: 'OTP sent', otp }); // Remove otp in production
  } catch (err) {
    next(err);
  }
};

const verifyOTP = async (req, res, next) => {
  try {
    const { phone, otp } = req.body;
    const user = await User.findOne({ phone });
    if (!user || user.otp !== otp || user.otpExpiry < Date.now()) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }

    user.otp = undefined;
    user.otpExpiry = undefined;
    user.isVerified = true;
    const { accessToken, refreshToken } = generateTokens(user._id);
    user.refreshToken = refreshToken;
    await user.save();

    res.json({ success: true, token: accessToken, refreshToken, user });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, refreshToken, getMe, logout, sendOTP, verifyOTP };
