import asyncHandler from '../middleware/asyncHandler.js';
import Session from '../models/Session.js';
import AuditLog from '../models/AuditLog.js';

// @desc    List this user's login sessions/devices, most recent first
// @route   GET /api/security/sessions
// @access  Private
const getSessions = asyncHandler(async (req, res) => {
  const sessions = await Session.find({ owner: req.user._id }).sort({ createdAt: -1 }).limit(25);
  res.json(sessions);
});

// @desc    Mark a session as revoked (bookkeeping/visibility — see Session
//          model's doc comment for the current scope limitation on this)
// @route   DELETE /api/security/sessions/:id
// @access  Private
const revokeSession = asyncHandler(async (req, res) => {
  const session = await Session.findById(req.params.id);
  if (!session) {
    res.status(404);
    throw new Error('Session not found');
  }
  if (session.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized');
  }
  session.revoked = true;
  await session.save();
  res.json({ message: 'Session marked as revoked' });
});

// @desc    Recent audit log entries for this user
// @route   GET /api/security/audit-log
// @access  Private
const getAuditLog = asyncHandler(async (req, res) => {
  const entries = await AuditLog.find({ owner: req.user._id }).sort({ createdAt: -1 }).limit(50);
  res.json(entries);
});

export { getSessions, revokeSession, getAuditLog };
