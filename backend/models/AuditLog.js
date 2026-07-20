import mongoose from 'mongoose';

// Lightweight audit trail. Populated via utils/auditLogger.js from a handful
// of existing controllers (login, register, document upload, share-link
// generation) as fire-and-forget calls that can never throw or block the
// primary request — see auditLogger.js for that guarantee.
const auditLogSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true }, // e.g. "login", "register", "document.upload"
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
    ip: { type: String },
  },
  { timestamps: true }
);

auditLogSchema.index({ owner: 1, createdAt: -1 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);
export default AuditLog;
