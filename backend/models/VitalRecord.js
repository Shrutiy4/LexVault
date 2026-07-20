import mongoose from 'mongoose';

// Health metric readings over time — weight, blood pressure, sugar,
// cholesterol, BMI. Net-new module, feeds the Recharts trend lines on the
// Analytics page. Blood pressure needs two numbers (systolic/diastolic),
// everything else is a single value — both shapes live on one schema so the
// frontend can query/chart all vital types through one endpoint.
const vitalRecordSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    familyMember: { type: mongoose.Schema.Types.ObjectId, ref: 'FamilyMember', default: null },

    type: {
      type: String,
      enum: ['Weight', 'BloodPressure', 'Sugar', 'Cholesterol', 'BMI'],
      required: true,
    },
    value: { type: Number, default: null }, // used by Weight, Sugar, Cholesterol, BMI
    systolic: { type: Number, default: null }, // used only by BloodPressure
    diastolic: { type: Number, default: null }, // used only by BloodPressure
    unit: { type: String }, // e.g. "kg", "mg/dL", "mmHg"
    recordedAt: { type: Date, required: true, default: Date.now },
    notes: { type: String },
  },
  { timestamps: true }
);

vitalRecordSchema.index({ owner: 1, type: 1, recordedAt: 1 });

const VitalRecord = mongoose.model('VitalRecord', vitalRecordSchema);
export default VitalRecord;
