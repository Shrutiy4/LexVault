import mongoose from 'mongoose';

// Login/device history for the Security settings page. IMPORTANT SCOPE NOTE:
// "revoking" a session here marks it inactive for the user's own visibility
// and audit trail — it does NOT currently invalidate the JWT itself, since
// the existing httpOnly-cookie JWT flow (authMiddleware.js) is intentionally
// left untouched by this module to avoid risking the core auth path. Making
// revoke a hard security boundary requires embedding a sessionId in the JWT
// and checking it in `protect` — see docs/PHASE9_SECURITY_NOTES.md.
const sessionSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userAgent: { type: String },
    ip: { type: String },
    revoked: { type: Boolean, default: false },
    lastActiveAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

sessionSchema.index({ owner: 1, createdAt: -1 });

const Session = mongoose.model('Session', sessionSchema);
export default Session;
