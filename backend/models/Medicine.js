import mongoose from 'mongoose';

// Medicine reminders + dosage tracking. This is a net-new module (no
// existing model touched) — tagged to a family member the same way
// Documents are, so one login can track medication for the whole family.
const medicineSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    familyMember: { type: mongoose.Schema.Types.ObjectId, ref: 'FamilyMember', default: null },

    name: { type: String, required: true },
    dosage: { type: String, required: true }, // e.g. "500mg", "1 tablet"
    frequency: {
      type: String,
      enum: ['Once daily', 'Twice daily', 'Three times daily', 'As needed', 'Weekly'],
      default: 'Once daily',
    },
    // Scheduled times of day, e.g. ["08:00", "20:00"] — drives the reminder UI.
    scheduleTimes: [{ type: String }],

    startDate: { type: Date, required: true },
    endDate: { type: Date, default: null }, // null = ongoing
    expiryDate: { type: Date, default: null }, // when the physical medicine/prescription expires

    notes: { type: String },
    active: { type: Boolean, default: true },

    // Simple dose log — one entry per taken/missed dose, used to compute
    // adherence and "missed medicine" tracking without needing a separate
    // collection for a v1 feature.
    doseLogs: [
      {
        date: { type: Date, required: true },
        status: { type: String, enum: ['taken', 'missed'], required: true },
      },
    ],
  },
  { timestamps: true }
);

medicineSchema.index({ owner: 1 });

const Medicine = mongoose.model('Medicine', medicineSchema);
export default Medicine;
