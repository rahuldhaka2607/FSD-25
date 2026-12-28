import { asyncHandler } from '../utils/asyncHandler.js';
import { streamStoredFile } from '../services/storageService.js';

export const getStoredFile = asyncHandler(async (req, res) => {
  const download = req.query.download === '1' || req.query.download === 'true';
  await streamStoredFile(req.params.id, res, { download });
});
