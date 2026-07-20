import express from 'express';
import {
  getMedicines, addMedicine, updateMedicine, deleteMedicine, logDose, getMedicineStats,
} from '../controllers/medicineController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Registered before '/:id' to avoid Express matching "stats" as an id param.
router.get('/stats', protect, getMedicineStats);

router.route('/').get(protect, getMedicines).post(protect, addMedicine);
router.route('/:id').put(protect, updateMedicine).delete(protect, deleteMedicine);
router.post('/:id/log', protect, logDose);

export default router;
