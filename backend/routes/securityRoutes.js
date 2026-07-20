import express from 'express';
import { getSessions, revokeSession, getAuditLog } from '../controllers/securityController.js';
import {
  requestPasswordReset, confirmPasswordReset,
  requestEmailVerification, confirmEmailVerification,
} from '../controllers/accountSecurityController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/sessions', protect, getSessions);
router.delete('/sessions/:id', protect, revokeSession);
router.get('/audit-log', protect, getAuditLog);

router.post('/password-reset/request', requestPasswordReset);
router.post('/password-reset/confirm', confirmPasswordReset);

router.post('/verify-email/request', protect, requestEmailVerification);
router.post('/verify-email/confirm', confirmEmailVerification);

export default router;
