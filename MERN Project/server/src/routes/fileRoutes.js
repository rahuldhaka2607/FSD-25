import { Router } from 'express';
import { getStoredFile } from '../controllers/fileController.js';

const router = Router();

router.get('/:id', getStoredFile);

export default router;
