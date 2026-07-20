import express from 'express';
import { getFamilyMembers, addFamilyMember, updateFamilyMember, deleteFamilyMember } from '../controllers/familyController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').get(protect, getFamilyMembers).post(protect, addFamilyMember);
router.route('/:id').put(protect, updateFamilyMember).delete(protect, deleteFamilyMember);

export default router;
