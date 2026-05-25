import express from 'express';
import { listPositions } from '../controllers/positionController.js';

const router = express.Router();

// Public: lấy danh sách positions
router.get('/', listPositions);

export default router;
