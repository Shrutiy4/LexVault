import crypto from 'crypto';
import asyncHandler from '../middleware/asyncHandler.js';
import User from '../models/User.js';
import logAudit from '../utils/auditLogger.js';

// ---------------------------------------------------------------------------
// SCOPE NOTE: The token generation, hashing, expiry, and verification logic
// below is fully real and independently testable. What's NOT implemented is
// actually emailing the link to the user — that requires a real provider
// (SendGrid/SES/SMTP via nodemailer) with credentials this environment
// doesn't have and can't verify. In development mode (NODE_ENV !== 'production'),
// the raw token/link is returned directly in the API response so the whole
// flow is testable end-to-end without an email provider. In production, wire
// a real send call where marked below — see docs/PHASE9_SECURITY_NOTES.md.
// ---------------------------------------------------------------------------

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

// @desc    Request a password reset link
// @route   POST /api/security/password-reset/request
// @body    { email }
// @access  Public
const requestPasswordReset = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });

  // Deliberately respond the same way whether or not the email exists, so
  // this endpoint can't be used to enumerate registered accounts.
  const genericResponse = { message: 'If that email is registered, a reset link has been sent.' };

  if (!user) return res.json(genericResponse);

  const rawToken = crypto.randomBytes(32).toString('hex');
  user.passwordResetTokenHash = hashToken(rawToken);
  user.passwordResetExpiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
  await user.save();

  logAudit(user._id, 'password_reset.requested', {}, req.ip);

  // Production deployment note: `resetUrl` is returned in the dev-mode
  // response below instead of being emailed — wire a real provider
  // (SendGrid/SES/nodemailer) here to send it instead. See
  // docs/PHASE9_SECURITY_NOTES.md for the exact integration point.
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${rawToken}`;

  if (process.env.NODE_ENV === 'production') {
    return res.json(genericResponse);
  }
  // Development mode only — makes the flow testable without an email provider.
  res.json({ ...genericResponse, devResetUrl: resetUrl });
});

// @desc    Complete a password reset using the token from the email/dev response
// @route   POST /api/security/password-reset/confirm
// @body    { token, newPassword }
// @access  Public
const confirmPasswordReset = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword) {
    res.status(400);
    throw new Error('Token and new password are required');
  }

  const user = await User.findOne({
    passwordResetTokenHash: hashToken(token),
    passwordResetExpiresAt: { $gt: new Date() },
  });

  if (!user) {
    res.status(400);
    throw new Error('This reset link is invalid or has expired');
  }

  user.password = newPassword; // re-hashed by the existing pre('save') hook — untouched
  user.passwordResetTokenHash = null;
  user.passwordResetExpiresAt = null;
  await user.save();

  logAudit(user._id, 'password_reset.completed', {}, req.ip);
  res.json({ message: 'Password has been reset. You can now log in.' });
});

// @desc    Request an email verification link for the logged-in user
// @route   POST /api/security/verify-email/request
// @access  Private
const requestEmailVerification = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user.isEmailVerified) {
    return res.json({ message: 'Email is already verified' });
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  user.emailVerificationTokenHash = hashToken(rawToken);
  user.emailVerificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
  await user.save();

  const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${rawToken}`;

  if (process.env.NODE_ENV === 'production') {
    // Production deployment note: send `verifyUrl` via a real email
    // provider here instead of returning it below — see
    // docs/PHASE9_SECURITY_NOTES.md.
    return res.json({ message: 'Verification email sent' });
  }
  res.json({ message: 'Verification email sent', devVerifyUrl: verifyUrl });
});

// @desc    Confirm email verification using the token
// @route   POST /api/security/verify-email/confirm
// @body    { token }
// @access  Public
const confirmEmailVerification = asyncHandler(async (req, res) => {
  const user = await User.findOne({
    emailVerificationTokenHash: hashToken(req.body.token || ''),
    emailVerificationExpiresAt: { $gt: new Date() },
  });

  if (!user) {
    res.status(400);
    throw new Error('This verification link is invalid or has expired');
  }

  user.isEmailVerified = true;
  user.emailVerificationTokenHash = null;
  user.emailVerificationExpiresAt = null;
  await user.save();

  logAudit(user._id, 'email.verified', {}, req.ip);
  res.json({ message: 'Email verified successfully' });
});

export { requestPasswordReset, confirmPasswordReset, requestEmailVerification, confirmEmailVerification };
