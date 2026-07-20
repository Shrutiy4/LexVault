import asyncHandler from '../middleware/asyncHandler.js';
import FamilyMember from '../models/FamilyMember.js';

// @desc    List family members for the logged-in user
// @route   GET /api/family
// @access  Private
const getFamilyMembers = asyncHandler(async (req, res) => {
  const members = await FamilyMember.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json(members);
});

// @desc    Add a family member
// @route   POST /api/family
// @access  Private
const addFamilyMember = asyncHandler(async (req, res) => {
  const { name, relation, dob, bloodGroup, permissions, isEmergencyContact, allergies, organDonor } = req.body;
  const member = await FamilyMember.create({
    owner: req.user._id,
    name,
    relation,
    dob,
    bloodGroup,
    permissions,
    isEmergencyContact,
    allergies,
    organDonor,
  });
  res.status(201).json(member);
});

// @desc    Update a family member (was missing entirely before Phase 5)
// @route   PUT /api/family/:id
// @access  Private
const updateFamilyMember = asyncHandler(async (req, res) => {
  const member = await FamilyMember.findById(req.params.id);
  if (!member) {
    res.status(404);
    throw new Error('Family member not found');
  }
  if (member.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to edit this family member');
  }

  const fields = ['name', 'relation', 'dob', 'bloodGroup', 'permissions', 'isEmergencyContact', 'allergies', 'organDonor'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) member[f] = req.body[f];
  });

  const updated = await member.save();
  res.json(updated);
});

// @desc    Delete a family member
// @route   DELETE /api/family/:id
// @access  Private
const deleteFamilyMember = asyncHandler(async (req, res) => {
  const member = await FamilyMember.findById(req.params.id);
  if (!member) {
    res.status(404);
    throw new Error('Family member not found');
  }
  if (member.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to delete this family member');
  }
  await member.deleteOne();
  res.json({ message: 'Family member removed' });
});

export { getFamilyMembers, addFamilyMember, updateFamilyMember, deleteFamilyMember };
