import mongoose from 'mongoose';
import { nanoid } from 'nanoid';

const documentSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    familyMember: { type: mongoose.Schema.Types.ObjectId, ref: 'FamilyMember', default: null }, // null = the account holder themself
    title: { type: String, required: true },
    category: {
      type: String,
      enum: [
        'Prescription',
        'Blood Report',
        'X-Ray',
        'Discharge Summary',
        'Vaccination Certificate',
        'Insurance Document',
        'Other',
      ],
      required: true,
    },
    disease: { type: String }, // free-text tag, e.g. "Diabetes", "Fracture" — used in search
    doctorName: { type: String },
    doctorContact: { type: String },
    hospital: { type: String },
    documentDate: { type: Date, required: true }, // date on the report itself, not upload date
    fileUrl: { type: String, required: true }, // path/URL to stored file
    fileName: { type: String, required: true }, // original filename
    fileType: { type: String }, // mime type
    notes: { type: String },
    // AI/OCR fields — populated later if you wire up an AI API (see README "Extending with AI")
    aiSummary: { type: String, default: null },
    extractedMedicines: [{ type: String }],
    // Public share: a random token that grants read-only access without login
    // (used for both QR-code sharing and "emergency access" links)
    shareToken: { type: String, default: null },
    shareExpiresAt: { type: Date, default: null },

    // --- Phase 3 additions (Document Management module) — all additive ---
    favorited: { type: Boolean, default: false },
    archived: { type: Boolean, default: false },
    folder: { type: String, default: null }, // simple string-path folder, e.g. "2024/Cardiology"
    fileSize: { type: Number, default: null }, // bytes — populated on upload for storage-usage accuracy
    contentHash: { type: String, default: null, index: true }, // SHA-256 of file bytes, used for duplicate detection
    // Optional password protection on top of the existing token+expiry share mechanism
    sharePasswordHash: { type: String, default: null },
    downloadLimit: { type: Number, default: null }, // null = unlimited
    downloadCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

documentSchema.index({ title: 'text', disease: 'text', doctorName: 'text' });
documentSchema.index({ owner: 1, documentDate: -1 });

documentSchema.methods.generateShareLink = function (hours = 48) {
  this.shareToken = nanoid(24);
  this.shareExpiresAt = new Date(Date.now() + hours * 60 * 60 * 1000);
  return this.shareToken;
};

const Document = mongoose.model('Document', documentSchema);
export default Document;
