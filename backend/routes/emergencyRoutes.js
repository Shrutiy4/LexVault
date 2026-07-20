import express from 'express';
import {
  getEmergencyProfile, updateEmergencyProfile,
  generateEmergencyShareLink, getPublicEmergencyProfile,
} from '../controllers/emergencyController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public route — no login required, this is what a QR code scan resolves to.
router.get('/shared/:token', getPublicEmergencyProfile);

router.route('/profile').get(protect, getEmergencyProfile).put(protect, updateEmergencyProfile);
router.post('/share', protect, generateEmergencyShareLink);

export default router;
