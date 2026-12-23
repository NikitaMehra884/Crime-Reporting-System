const path = require('path');
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('cloudinary').v2;
const config = require('../config/env');

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'video/mp4',
  'video/quicktime',
  'video/webm',
]);

const ALLOWED_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.pdf',
  '.mp4',
  '.mov',
  '.webm',
]);

const isCloudinaryConfigured = Boolean(
  config.cloudinary.cloudName &&
    config.cloudinary.apiKey &&
    config.cloudinary.apiSecret
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret,
  });
}

const storage = isCloudinaryConfigured
  ? new CloudinaryStorage({
      cloudinary,
      params: async (req, file) => {
        const isPdf = file.mimetype === 'application/pdf';
        const isVideo = file.mimetype.startsWith('video/');
        return {
          folder: 'crime_evidence',
          resource_type: isVideo ? 'video' : isPdf ? 'raw' : 'image',
          allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'pdf', 'mp4', 'mov', 'webm'],
        };
      },
    })
  : multer.memoryStorage();

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!ALLOWED_MIME_TYPES.has(file.mimetype) || !ALLOWED_EXTENSIONS.has(ext)) {
    const err = new Error('Invalid file type. Allowed formats: JPG, PNG, WEBP, PDF, MP4, MOV, WEBM.');
    err.statusCode = 400;
    return cb(err, false);
  }
  return cb(null, true);
}

const multerInstance = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
});

function handleEvidenceUpload(req, res, next) {
  const uploadSingle = multerInstance.single('evidence');
  uploadSingle(req, res, (err) => {
    if (!err) {
      if (req.file && !isCloudinaryConfigured) {
        return res.status(503).json({
          message: 'Evidence storage is not configured on the server. Please submit without an attachment or contact the administrator.',
        });
      }
      return next();
    }

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ message: 'Evidence file exceeds the 10 MB size limit.' });
      }
      return res.status(400).json({ message: `File upload error: ${err.message}` });
    }

    return res.status(err.statusCode || 400).json({
      message: err.message || 'Invalid evidence file.',
    });
  });
}

module.exports = {
  handleEvidenceUpload,
  isCloudinaryConfigured,
  MAX_FILE_SIZE_BYTES,
};
