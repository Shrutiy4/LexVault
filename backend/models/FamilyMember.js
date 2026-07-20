import mongoose from 'mongoose';

// A "dependent" profile under a patient account (e.g. spouse, child, parent).
// Documents can be tagged to a family member so one login manages a whole family's records.
const familyMemberSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    relation: { type: String, required: true }, // e.g. "Spouse", "Son", "Mother"
    dob: { type: Date },
    bloodGroup: { type: String },

    // --- Phase 5 additions (Family Management module) — all additive ---
    // "viewOnly" (default) means this dependent profile is just a tagging
    // target for documents. "caregiverAccess" is architecture for a future
    // feature where a family member gets their own login and can manage
    // documents on the owner's behalf — schema is ready, login-delegation
    // logic itself is intentionally out of scope for this module (see
    // Known Limitations in the module notes).
    permissions: { type: String, enum: ['viewOnly', 'caregiverAccess'], default: 'viewOnly' },
    isEmergencyContact: { type: Boolean, default: false },
    allergies: [{ type: String }],
    organDonor: { type: Boolean, default: false },
  },
  { timestamps: true }
);

familyMemberSchema.index({ owner: 1 });

const FamilyMember = mongoose.model('FamilyMember', familyMemberSchema);
export default FamilyMember;
