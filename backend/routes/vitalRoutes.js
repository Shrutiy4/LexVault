import express from 'express';
import { getVitals, addVital, deleteVital, getVitalTrends } from '../controllers/vitalController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/trends', protect, getVitalTrends);
router.route('/').get(protect, getVitals).post(protect, addVital);
router.delete('/:id', protect, deleteVital);

export default router;
