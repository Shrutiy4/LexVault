import asyncHandler from '../middleware/asyncHandler.js';
import Medicine from '../models/Medicine.js';

// @desc    List medicines for the logged-in user, optionally filtered
// @route   GET /api/medicines?familyMember=&active=
// @access  Private
const getMedicines = asyncHandler(async (req, res) => {
  const query = { owner: req.user._id };
  if (req.query.familyMember) query.familyMember = req.query.familyMember;
  if (req.query.active !== undefined) query.active = req.query.active === 'true';

  const medicines = await Medicine.find(query).sort({ createdAt: -1 });
  res.json(medicines);
});

// @desc    Add a medicine
// @route   POST /api/medicines
// @access  Private
const addMedicine = asyncHandler(async (req, res) => {
  const medicine = await Medicine.create({ ...req.body, owner: req.user._id });
  res.status(201).json(medicine);
});

// @desc    Update a medicine
// @route   PUT /api/medicines/:id
// @access  Private
const updateMedicine = asyncHandler(async (req, res) => {
  const medicine = await Medicine.findById(req.params.id);
  if (!medicine) {
    res.status(404);
    throw new Error('Medicine not found');
  }
  if (medicine.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized');
  }

  const fields = ['name', 'dosage', 'frequency', 'scheduleTimes', 'startDate', 'endDate', 'expiryDate', 'notes', 'active'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) medicine[f] = req.body[f];
  });

  res.json(await medicine.save());
});

// @desc    Delete a medicine
// @route   DELETE /api/medicines/:id
// @access  Private
const deleteMedicine = asyncHandler(async (req, res) => {
  const medicine = await Medicine.findById(req.params.id);
  if (!medicine) {
    res.status(404);
    throw new Error('Medicine not found');
  }
  if (medicine.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized');
  }
  await medicine.deleteOne();
  res.json({ message: 'Medicine removed' });
});

// @desc    Log a dose as taken or missed for today (or a specified date)
// @route   POST /api/medicines/:id/log
// @body    { status: 'taken' | 'missed', date? }
// @access  Private
const logDose = asyncHandler(async (req, res) => {
  const medicine = await Medicine.findById(req.params.id);
  if (!medicine) {
    res.status(404);
    throw new Error('Medicine not found');
  }
  if (medicine.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized');
  }

  const { status, date } = req.body;
  if (!['taken', 'missed'].includes(status)) {
    res.status(400);
    throw new Error("status must be 'taken' or 'missed'");
  }

  medicine.doseLogs.push({ date: date ? new Date(date) : new Date(), status });
  await medicine.save();
  res.status(201).json(medicine);
});

// @desc    Adherence stats across all active medicines — feeds a dashboard widget
// @route   GET /api/medicines/stats
// @access  Private
const getMedicineStats = asyncHandler(async (req, res) => {
  const medicines = await Medicine.find({ owner: req.user._id });

  const now = new Date();
  const expiringSoon = medicines.filter(
    (m) => m.expiryDate && m.expiryDate > now && m.expiryDate < new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
  ).length;

  let taken = 0;
  let missed = 0;
  medicines.forEach((m) => {
    m.doseLogs.forEach((log) => {
      if (log.status === 'taken') taken += 1;
      else missed += 1;
    });
  });

  res.json({
    activeCount: medicines.filter((m) => m.active).length,
    expiringSoon,
    totalDosesLogged: taken + missed,
    taken,
    missed,
    adherenceRate: taken + missed > 0 ? Math.round((taken / (taken + missed)) * 100) : null,
  });
});

export { getMedicines, addMedicine, updateMedicine, deleteMedicine, logDose, getMedicineStats };
