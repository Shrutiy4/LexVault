import asyncHandler from '../middleware/asyncHandler.js';
import Appointment from '../models/Appointment.js';

// @desc    List appointments, optionally filtered by status/familyMember/date range
// @route   GET /api/appointments?status=&familyMember=&from=&to=
// @access  Private
const getAppointments = asyncHandler(async (req, res) => {
  const { status, familyMember, from, to } = req.query;
  const query = { owner: req.user._id };

  if (status) query.status = status;
  if (familyMember) query.familyMember = familyMember;
  if (from || to) {
    query.date = {};
    if (from) query.date.$gte = new Date(from);
    if (to) query.date.$lte = new Date(to);
  }

  const appointments = await Appointment.find(query).sort({ date: 1 }).populate('relatedDocument', 'title fileUrl');
  res.json(appointments);
});

// @desc    Create an appointment
// @route   POST /api/appointments
// @access  Private
const createAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.create({ ...req.body, owner: req.user._id });
  res.status(201).json(appointment);
});

// @desc    Update an appointment (status, notes, reschedule, etc.)
// @route   PUT /api/appointments/:id
// @access  Private
const updateAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    res.status(404);
    throw new Error('Appointment not found');
  }
  if (appointment.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized');
  }

  const fields = ['doctorName', 'hospital', 'type', 'date', 'status', 'notes', 'followUpDate', 'relatedDocument'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) appointment[f] = req.body[f];
  });

  res.json(await appointment.save());
});

// @desc    Delete an appointment
// @route   DELETE /api/appointments/:id
// @access  Private
const deleteAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    res.status(404);
    throw new Error('Appointment not found');
  }
  if (appointment.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized');
  }
  await appointment.deleteOne();
  res.json({ message: 'Appointment removed' });
});

// @desc    Upcoming appointments (next 30 days) — feeds the dashboard
// @route   GET /api/appointments/upcoming
// @access  Private
const getUpcomingAppointments = asyncHandler(async (req, res) => {
  const now = new Date();
  const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const appointments = await Appointment.find({
    owner: req.user._id,
    status: 'Scheduled',
    date: { $gte: now, $lte: in30Days },
  }).sort({ date: 1 });

  res.json(appointments);
});

export { getAppointments, createAppointment, updateAppointment, deleteAppointment, getUpcomingAppointments };
