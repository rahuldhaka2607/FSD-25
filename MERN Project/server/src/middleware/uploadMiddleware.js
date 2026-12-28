import path from 'node:path';
import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

const DEFAULT_ALLOWED_EXT = [
  '.pdf',
  '.doc',
  '.docx',
  '.ppt',
  '.pptx',
  '.xls',
  '.xlsx',
  '.txt',
  '.md',
  '.zip',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
];

export function createUploadMiddleware({
  maxSizeMb = 10,
  allowedExtensions = DEFAULT_ALLOWED_EXT,
} = {}) {
  return multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: maxSizeMb * 1024 * 1024,
    },
    fileFilter(_req, file, cb) {
      const ext = path.extname(file.originalname || '').toLowerCase();
      if (!allowedExtensions.includes(ext)) {
        return cb(
          new ApiError(
            400,
            `Unsupported file type (${ext || 'unknown'}). Allowed: ${allowedExtensions.join(', ')}`
          )
        );
      }
      return cb(null, true);
    },
  });
}

export const uploadDocument = createUploadMiddleware({ maxSizeMb: 10 });
export const uploadAvatar = createUploadMiddleware({
  maxSizeMb: 3,
  allowedExtensions: ['.png', '.jpg', '.jpeg', '.webp'],
});
