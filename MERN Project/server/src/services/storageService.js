import { Readable } from 'node:stream';
import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

const hasCloudinary = Boolean(
  env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret
);

if (hasCloudinary) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
}

function getBucket() {
  if (!mongoose.connection.db) {
    throw new ApiError(503, 'Database storage is not connected yet.');
  }
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: 'campusplus_files',
  });
}

export function sanitizeFilename(name = 'document') {
  return String(name)
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_{2,}/g, '_')
    .slice(0, 120);
}

export async function saveUploadedFile({ buffer, originalname, mimetype, size, folder = 'general' }) {
  if (!buffer || !buffer.length) {
    throw new ApiError(400, 'Uploaded file is empty.');
  }

  const cleanName = sanitizeFilename(originalname);

  if (hasCloudinary) {
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: `campusplus/${folder}`,
          resource_type: 'auto',
          public_id: `${Date.now()}-${cleanName.replace(/\.[^.]+$/, '')}`,
        },
        (err, res) => {
          if (err) return reject(err);
          return resolve(res);
        }
      );
      Readable.from(buffer).pipe(uploadStream);
    });

    return {
      storage: 'cloudinary',
      filename: cleanName,
      url: result.secure_url,
      fileId: result.public_id,
      mimeType: mimetype,
      size: size || buffer.length,
    };
  }

  const bucket = getBucket();
  const fileId = await new Promise((resolve, reject) => {
    const uploadStream = bucket.openUploadStream(cleanName, {
      contentType: mimetype,
      metadata: {
        folder,
        originalName: cleanName,
        size: size || buffer.length,
      },
    });
    uploadStream.on('error', reject);
    uploadStream.on('finish', () => resolve(String(uploadStream.id)));
    Readable.from(buffer).pipe(uploadStream);
  });

  return {
    storage: 'gridfs',
    filename: cleanName,
    url: `/api/files/${fileId}`,
    fileId,
    mimeType: mimetype,
    size: size || buffer.length,
  };
}

export async function streamStoredFile(fileId, res, { download = false } = {}) {
  if (!mongoose.Types.ObjectId.isValid(fileId)) {
    throw new ApiError(400, 'Invalid file identifier.');
  }

  const bucket = getBucket();
  const objectId = new mongoose.Types.ObjectId(fileId);
  const files = await bucket.find({ _id: objectId }).limit(1).toArray();

  if (!files.length) {
    throw new ApiError(404, 'Requested file was not found.');
  }

  const fileDoc = files[0];
  const contentType = fileDoc.contentType || 'application/octet-stream';
  const safeName = sanitizeFilename(fileDoc.filename || 'file');

  res.setHeader('Content-Type', contentType);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader(
    'Content-Disposition',
    `${download ? 'attachment' : 'inline'}; filename="${safeName}"`
  );
  if (typeof fileDoc.length === 'number') {
    res.setHeader('Content-Length', String(fileDoc.length));
  }

  const downloadStream = bucket.openDownloadStream(objectId);
  downloadStream.on('error', () => {
    if (!res.headersSent) {
      res.status(404).json({ success: false, message: 'Unable to read stored file.' });
    }
  });
  downloadStream.pipe(res);
}

export async function deleteStoredFile({ storage, fileId }) {
  if (!fileId) return;
  try {
    if (storage === 'cloudinary' && hasCloudinary) {
      await cloudinary.uploader.destroy(fileId, { resource_type: 'auto' });
      return;
    }
    if (mongoose.Types.ObjectId.isValid(fileId)) {
      const bucket = getBucket();
      await bucket.delete(new mongoose.Types.ObjectId(fileId));
    }
  } catch {
    // Non-fatal cleanup
  }
}
