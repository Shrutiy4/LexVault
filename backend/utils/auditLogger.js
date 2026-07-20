import AuditLog from '../models/AuditLog.js';

// Called from existing controllers as a side-effect, not awaited in a way
// that could ever fail the primary operation. If the audit write itself
// fails (e.g. a transient DB hiccup), we log to console and move on —
// losing an audit entry is acceptable, breaking a login/upload because the
// audit write failed is not.
const logAudit = (ownerId, action, meta = {}, ip = null) => {
  AuditLog.create({ owner: ownerId, action, meta, ip }).catch((err) => {
    console.error(`[audit] failed to log "${action}" for user ${ownerId}:`, err.message);
  });
};

export default logAudit;
