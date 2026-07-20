import express from 'express';
import {
  uploadDocument, getDocuments, getDocumentById, updateDocument,
  deleteDocument, generateShareLink, getSharedDocument, exportDocumentsAsZip,
  toggleFavorite, toggleArchive, getFolders,
} from '../controllers/documentController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Public route — must be registered before the '/:id' param route below,
// otherwise Express would try to match "shared" as a document id.
router.get('/shared/:token', getSharedDocument);

router.get('/export/zip', protect, exportDocumentsAsZip);

// Phase 3 addition — same "register before /:id" rule applies here.
router.get('/folders', protect, getFolders);

router.route('/').get(protect, getDocuments).post(protect, upload.single('file'), uploadDocument);

router
  .route('/:id')
  .get(protect, getDocumentById)
  .put(protect, updateDocument)
  .delete(protect, deleteDocument);

router.post('/:id/share', protect, generateShareLink);

// Phase 3 additions — Document Management module
router.patch('/:id/favorite', protect, toggleFavorite);
router.patch('/:id/archive', protect, toggleArchive);

export default router;
