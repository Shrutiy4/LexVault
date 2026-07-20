import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { nanoid } from 'nanoid';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    phone: { type: String },
    role: { type: String, enum: ['patient', 'doctor', 'admin'], default: 'patient' },
    bloodGroup: { type: String },
    dob: { type: Date },

    // --- Phase 4 additions (Emergency Features module) — all additive ---
    allergies: [{ type: String }],
    organDonor: { type: Boolean, default: false },
    emergencyContacts: [
      {
        name: { type: String, required: true },
        relation: { type: String },
        phone: { type: String, required: true },
      },
    ],
    // Public, read-only "Medical ID" share link — same token+expiry pattern
    // already used by Document sharing, applied to the user's emergency profile.
    emergencyShareToken: { type: String, default: null },
    emergencyShareExpiresAt: { type: Date, default: null },

    // --- Phase 9 additions (Security Hardening module) — all additive ---
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationTokenHash: { type: String, default: null },
    emailVerificationExpiresAt: { type: Date, default: null },

    passwordResetTokenHash: { type: String, default: null },
    passwordResetExpiresAt: { type: Date, default: null },

    // Architecture placeholder only — no TOTP/SMS flow is implemented yet.
    // This field exists so the schema and settings UI are ready for it;
    // see docs/PHASE9_SECURITY_NOTES.md for what's actually needed to make
    // this functional (a TOTP secret field + verify-code endpoint).
    twoFactorEnabled: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Hash password only when it's new or changed
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// Emergency Medical ID links don't expire quickly like document shares —
// a paramedic needs this to still work weeks later — so the default is
// much longer (1 year) unless the user picks a shorter window.
userSchema.methods.generateEmergencyShareLink = function (hours = 24 * 365) {
  this.emergencyShareToken = nanoid(24);
  this.emergencyShareExpiresAt = new Date(Date.now() + hours * 60 * 60 * 1000);
  return this.emergencyShareToken;
};

const User = mongoose.model('User', userSchema);
export default User;
