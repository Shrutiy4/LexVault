import asyncHandler from '../middleware/asyncHandler.js';
import User from '../models/User.js';
import Session from '../models/Session.js';
import generateToken from '../utils/generateToken.js';
import logAudit from '../utils/auditLogger.js';

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, phone, dob, bloodGroup } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('User already exists with this email');
  }

  const user = await User.create({ name, email, password, phone, dob, bloodGroup });

  if (user) {
    generateToken(res, user._id);

    // Phase 9 addition: record this login as a device/session entry and an
    // audit event. Fire-and-forget — cannot fail or delay the response below.
    Session.create({ owner: user._id, userAgent: req.headers['user-agent'], ip: req.ip }).catch(() => {});
    logAudit(user._id, 'register', { email: user.email }, req.ip);

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (user && (await user.matchPassword(password))) {
    generateToken(res, user._id);

    Session.create({ owner: user._id, userAgent: req.headers['user-agent'], ip: req.ip }).catch(() => {});
    logAudit(user._id, 'login', { email: user.email }, req.ip);

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

// @desc    Logout user / clear cookie
// @route   POST /api/auth/logout
// @access  Private
const logoutUser = asyncHandler(async (req, res) => {
  res.cookie('jwt', '', { httpOnly: true, expires: new Date(0) });
  logAudit(req.user._id, 'logout', {}, req.ip);
  res.json({ message: 'Logged out successfully' });
});

// @desc    Get logged-in user's profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
  res.json(req.user);
});

// @desc    Update logged-in user's profile
// @route   PUT /api/auth/profile
// @access  Private
const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.name = req.body.name || user.name;
  user.phone = req.body.phone || user.phone;
  user.bloodGroup = req.body.bloodGroup || user.bloodGroup;
  user.dob = req.body.dob || user.dob;
  if (req.body.password) user.password = req.body.password;

  const updated = await user.save();
  res.json({
    _id: updated._id,
    name: updated.name,
    email: updated.email,
    role: updated.role,
  });
});

export { registerUser, loginUser, logoutUser, getUserProfile, updateUserProfile };
