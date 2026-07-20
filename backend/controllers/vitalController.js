import asyncHandler from '../middleware/asyncHandler.js';
import VitalRecord from '../models/VitalRecord.js';

// @desc    List vital readings, optionally filtered by type/familyMember
// @route   GET /api/vitals?type=&familyMember=
// @access  Private
const getVitals = asyncHandler(async (req, res) => {
  const query = { owner: req.user._id };
  if (req.query.type) query.type = req.query.type;
  if (req.query.familyMember) query.familyMember = req.query.familyMember;

  const vitals = await VitalRecord.find(query).sort({ recordedAt: 1 });
  res.json(vitals);
});

// @desc    Add a vital reading
// @route   POST /api/vitals
// @access  Private
const addVital = asyncHandler(async (req, res) => {
  const vital = await VitalRecord.create({ ...req.body, owner: req.user._id });
  res.status(201).json(vital);
});

// @desc    Delete a vital reading
// @route   DELETE /api/vitals/:id
// @access  Private
const deleteVital = asyncHandler(async (req, res) => {
  const vital = await VitalRecord.findById(req.params.id);
  if (!vital) {
    res.status(404);
    throw new Error('Vital record not found');
  }
  if (vital.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized');
  }
  await vital.deleteOne();
  res.json({ message: 'Vital record removed' });
});

// @desc    Trend data grouped by type, shaped directly for Recharts —
//          { Weight: [{date, value}, ...], BloodPressure: [{date, systolic, diastolic}, ...], ... }
// @route   GET /api/vitals/trends
// @access  Private
const getVitalTrends = asyncHandler(async (req, res) => {
  const vitals = await VitalRecord.find({ owner: req.user._id }).sort({ recordedAt: 1 });

  const trends = {};
  vitals.forEach((v) => {
    if (!trends[v.type]) trends[v.type] = [];
    trends[v.type].push({
      date: v.recordedAt,
      value: v.value,
      systolic: v.systolic,
      diastolic: v.diastolic,
    });
  });

  res.json(trends);
});

export { getVitals, addVital, deleteVital, getVitalTrends };
