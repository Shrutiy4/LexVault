import asyncHandler from '../middleware/asyncHandler.js';
import User from '../models/User.js';

// @desc    Get the logged-in user's emergency/medical-ID profile
// @route   GET /api/emergency/profile
// @access  Private
const getEmergencyProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select(
    'name bloodGroup allergies organDonor emergencyContacts dob'
  );
  res.json(user);
});

// @desc    Update emergency/medical-ID fields
// @route   PUT /api/emergency/profile
// @access  Private
// Deliberately a separate endpoint from PUT /api/auth/profile — keeps the
// existing auth profile update logic completely untouched, and keeps this
// module's fields (allergies, organDonor, emergencyContacts) self-contained.
const updateEmergencyProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (req.body.bloodGroup !== undefined) user.bloodGroup = req.body.bloodGroup;
  if (req.body.allergies !== undefined) user.allergies = req.body.allergies;
  if (req.body.organDonor !== undefined) user.organDonor = req.body.organDonor;
  if (req.body.emergencyContacts !== undefined) user.emergencyContacts = req.body.emergencyContacts;

  const updated = await user.save();
  res.json({
    name: updated.name,
    bloodGroup: updated.bloodGroup,
    allergies: updated.allergies,
    organDonor: updated.organDonor,
    emergencyContacts: updated.emergencyContacts,
  });
});

// @desc    Generate a public, read-only Medical ID share link (for the QR code)
// @route   POST /api/emergency/share
// @access  Private
const generateEmergencyShareLink = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const hours = req.body.hours ? Number(req.body.hours) : undefined;
  const token = user.generateEmergencyShareLink(hours);
  await user.save();

  res.json({
    shareToken: token,
    shareUrl: `${process.env.CLIENT_URL}/emergency/${token}`,
    expiresAt: user.emergencyShareExpiresAt,
  });
});

// @desc    Public Medical ID lookup — what a paramedic/doctor sees, no login
// @route   GET /api/emergency/shared/:token
// @access  Public
const getPublicEmergencyProfile = asyncHandler(async (req, res) => {
  const user = await User.findOne({ emergencyShareToken: req.params.token });

  if (!user || !user.emergencyShareExpiresAt || user.emergencyShareExpiresAt < new Date()) {
    res.status(404);
    throw new Error('This Medical ID link is invalid or has expired');
  }

  // Deliberately minimal — exactly what emergency responders need, nothing else
  // (no email, no documents, no account info).
  res.json({
    name: user.name,
    bloodGroup: user.bloodGroup,
    allergies: user.allergies,
    organDonor: user.organDonor,
    emergencyContacts: user.emergencyContacts,
  });
});

export { getEmergencyProfile, updateEmergencyProfile, generateEmergencyShareLink, getPublicEmergencyProfile };
