import mongoose from 'mongoose';

// Doctor/hospital appointments, follow-ups, and visit notes. Net-new module,
// same owner/familyMember tagging pattern as Document and Medicine.
const appointmentSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    familyMember: { type: mongoose.Schema.Types.ObjectId, ref: 'FamilyMember', default: null },

    doctorName: { type: String, required: true },
    hospital: { type: String },
    type: {
      type: String,
      enum: ['Consultation', 'Follow-up', 'Surgery', 'Vaccination', 'Lab Test', 'Other'],
      default: 'Consultation',
    },
    date: { type: Date, required: true },
    status: { type: String, enum: ['Scheduled', 'Completed', 'Cancelled'], default: 'Scheduled' },
    notes: { type: String },
    followUpDate: { type: Date, default: null },
    // Optional link to the document that came out of this appointment
    // (e.g. a prescription or discharge summary) — reuses the existing
    // Document collection via reference, no duplication of file logic.
    relatedDocument: { type: mongoose.Schema.Types.ObjectId, ref: 'Document', default: null },
  },
  { timestamps: true }
);

appointmentSchema.index({ owner: 1, date: 1 });

const Appointment = mongoose.model('Appointment', appointmentSchema);
export default Appointment;
