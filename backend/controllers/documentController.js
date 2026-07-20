import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import archiver from 'archiver';
import bcrypt from 'bcryptjs';
import asyncHandler from '../middleware/asyncHandler.js';
import Document from '../models/Document.js';
import logAudit from '../utils/auditLogger.js';

// @desc    Upload a new document
// @route   POST /api/documents
// @access  Private
const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('No file uploaded');
  }

  const {
    title,
    category,
    disease,
    doctorName,
    doctorContact,
    hospital,
    documentDate,
    notes,
    familyMember,
    folder,
  } = req.body;

  // Duplicate detection: hash the uploaded file's bytes and check if this
  // owner already has a document with the same content hash. We still allow
  // the upload (a user may legitimately want two copies, e.g. one per family
  // member) — we just flag it in the response so the frontend can warn.
  const fileBuffer = fs.readFileSync(req.file.path);
  const contentHash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
  const existingDuplicate = await Document.findOne({ owner: req.user._id, contentHash });

  const doc = await Document.create({
    owner: req.user._id,
    familyMember: familyMember || null,
    title,
    category,
    disease,
    doctorName,
    doctorContact,
    hospital,
    documentDate,
    notes,
    folder: folder || null,
    fileUrl: `/uploads/${req.file.filename}`,
    fileName: req.file.originalname,
    fileType: req.file.mimetype,
    fileSize: req.file.size,
    contentHash,
  });

  res.status(201).json({
    ...doc.toObject(),
    isDuplicate: !!existingDuplicate,
    duplicateOfId: existingDuplicate?._id || null,
  });

  logAudit(req.user._id, 'document.upload', { documentId: doc._id, category: doc.category }, req.ip);
});

// @desc    Get all documents for logged-in user (with search/filter)
// @route   GET /api/documents?keyword=&category=&familyMember=&from=&to=
// @access  Private
const getDocuments = asyncHandler(async (req, res) => {
  const { keyword, category, familyMember, from, to, favorited, archived, folder, sort } = req.query;

  const query = { owner: req.user._id };

  if (category) query.category = category;
  if (familyMember) query.familyMember = familyMember;
  if (folder) query.folder = folder;

  // By default, archived documents are hidden from the main list (same
  // convention as Gmail/Dropbox) — pass ?archived=true explicitly to view them.
  query.archived = archived === 'true' ? true : archived === 'false' ? false : { $ne: true };

  if (favorited === 'true') query.favorited = true;

  if (from || to) {
    query.documentDate = {};
    if (from) query.documentDate.$gte = new Date(from);
    if (to) query.documentDate.$lte = new Date(to);
  }

  if (keyword) {
    // Matches against title, disease tag, or doctor name (case-insensitive)
    const regex = new RegExp(keyword, 'i');
    query.$or = [{ title: regex }, { disease: regex }, { doctorName: regex }, { hospital: regex }];
  }

  const SORT_OPTIONS = {
    dateDesc: { documentDate: -1 },
    dateAsc: { documentDate: 1 },
    titleAsc: { title: 1 },
    recentlyAdded: { createdAt: -1 },
  };
  const sortBy = SORT_OPTIONS[sort] || SORT_OPTIONS.dateDesc;

  const documents = await Document.find(query).sort(sortBy);
  res.json(documents);
});

// @desc    Get single document by id
// @route   GET /api/documents/:id
// @access  Private
const getDocumentById = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) {
    res.status(404);
    throw new Error('Document not found');
  }
  if (doc.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to view this document');
  }
  res.json(doc);
});

// @desc    Update document metadata
// @route   PUT /api/documents/:id
// @access  Private
const updateDocument = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) {
    res.status(404);
    throw new Error('Document not found');
  }
  if (doc.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to edit this document');
  }

  const fields = [
    'title', 'category', 'disease', 'doctorName',
    'doctorContact', 'hospital', 'documentDate', 'notes', 'folder',
  ];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) doc[f] = req.body[f];
  });

  const updated = await doc.save();
  res.json(updated);
});

// @desc    Delete a document
// @route   DELETE /api/documents/:id
// @access  Private
const deleteDocument = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) {
    res.status(404);
    throw new Error('Document not found');
  }
  if (doc.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to delete this document');
  }

  const filePath = path.resolve('.' + doc.fileUrl);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

  await doc.deleteOne();
  res.json({ message: 'Document deleted' });
});

// @desc    Generate a shareable (QR / emergency access) read-only link
// @route   POST /api/documents/:id/share
// @access  Private
const generateShareLink = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) {
    res.status(404);
    throw new Error('Document not found');
  }
  if (doc.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to share this document');
  }

  const hours = Number(req.body.hours) || 48;
  const { password, downloadLimit } = req.body;

  const token = doc.generateShareLink(hours);

  // Both new options are optional — omitting them preserves the exact
  // original behavior (no password, unlimited downloads).
  doc.sharePasswordHash = password ? await bcrypt.hash(password, 10) : null;
  doc.downloadLimit = downloadLimit ? Number(downloadLimit) : null;
  doc.downloadCount = 0;

  await doc.save();

  res.json({
    shareToken: token,
    shareUrl: `${process.env.CLIENT_URL}/shared/${token}`,
    expiresAt: doc.shareExpiresAt,
    passwordProtected: !!doc.sharePasswordHash,
    downloadLimit: doc.downloadLimit,
  });

  logAudit(req.user._id, 'document.share_link_generated', { documentId: doc._id }, req.ip);
});

// @desc    Access a document via its public share token (no login required)
// @route   GET /api/documents/shared/:token?password=
// @access  Public
const getSharedDocument = asyncHandler(async (req, res) => {
  const doc = await Document.findOne({ shareToken: req.params.token });

  if (!doc || !doc.shareExpiresAt || doc.shareExpiresAt < new Date()) {
    res.status(404);
    throw new Error('This share link is invalid or has expired');
  }

  if (doc.sharePasswordHash) {
    const providedPassword = req.query.password;
    if (!providedPassword) {
      return res.status(401).json({ requiresPassword: true, message: 'This link is password protected' });
    }
    const matches = await bcrypt.compare(providedPassword, doc.sharePasswordHash);
    if (!matches) {
      return res.status(401).json({ requiresPassword: true, message: 'Incorrect password' });
    }
  }

  if (doc.downloadLimit && doc.downloadCount >= doc.downloadLimit) {
    res.status(410);
    throw new Error('This link has reached its download limit');
  }

  doc.downloadCount += 1;
  await doc.save();

  // Only expose what a hospital/doctor needs in an emergency — not the full account.
  res.json({
    title: doc.title,
    category: doc.category,
    disease: doc.disease,
    doctorName: doc.doctorName,
    hospital: doc.hospital,
    documentDate: doc.documentDate,
    fileUrl: doc.fileUrl,
    fileName: doc.fileName,
    aiSummary: doc.aiSummary,
  });
});

// @desc    Download all of the user's documents as a single ZIP
// @route   GET /api/documents/export/zip
// @access  Private
const exportDocumentsAsZip = asyncHandler(async (req, res) => {
  const documents = await Document.find({ owner: req.user._id });

  res.attachment('lexvault-records.zip');
  const archive = archiver('zip', { zlib: { level: 9 } });
  archive.pipe(res);

  documents.forEach((doc) => {
    const filePath = path.resolve('.' + doc.fileUrl);
    if (fs.existsSync(filePath)) {
      // Prefix with category so the ZIP is organised into folders, e.g. "Blood Report/report.pdf"
      archive.file(filePath, { name: `${doc.category}/${doc.fileName}` });
    }
  });

  archive.finalize();
});

// @desc    Toggle favorite status on a document
// @route   PATCH /api/documents/:id/favorite
// @access  Private
const toggleFavorite = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) {
    res.status(404);
    throw new Error('Document not found');
  }
  if (doc.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized');
  }
  doc.favorited = !doc.favorited;
  await doc.save();
  res.json({ _id: doc._id, favorited: doc.favorited });
});

// @desc    Toggle archive status on a document
// @route   PATCH /api/documents/:id/archive
// @access  Private
const toggleArchive = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) {
    res.status(404);
    throw new Error('Document not found');
  }
  if (doc.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized');
  }
  doc.archived = !doc.archived;
  await doc.save();
  res.json({ _id: doc._id, archived: doc.archived });
});

// @desc    List distinct folder names the user has created, with document counts
// @route   GET /api/documents/folders
// @access  Private
const getFolders = asyncHandler(async (req, res) => {
  const folders = await Document.aggregate([
    { $match: { owner: req.user._id, folder: { $ne: null } } },
    { $group: { _id: '$folder', count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);
  res.json(folders.map((f) => ({ name: f._id, count: f.count })));
});

export {
  uploadDocument,
  getDocuments,
  getDocumentById,
  updateDocument,
  deleteDocument,
  generateShareLink,
  getSharedDocument,
  exportDocumentsAsZip,
  toggleFavorite,
  toggleArchive,
  getFolders,
};
