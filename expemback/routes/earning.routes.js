import express from 'express';
import { earningsController } from '../controllers/earning.controller.js';
import { verifyJWT } from '../middleware/auth.middleware.js';

const router = express.Router();

// Apply authentication middleware to all routes
router.use(verifyJWT);

// GET routes
router.get('/', earningsController.getAllEarnings);
router.get('/categories', earningsController.getCategories);
router.get('/summary', earningsController.getEarningsSummary);
router.get('/date-range', earningsController.getEarningsByDateRange);
router.get('/category/:category', earningsController.getEarningsByCategory);
router.get('/:earningId', earningsController.getEarningById);

// POST routes
router.post('/', earningsController.createEarning);
router.post('/bulk-delete', earningsController.bulkDeleteEarnings);

// PUT routes
router.put('/:earningId', earningsController.updateEarning);

// DELETE routes
router.delete('/:earningId', earningsController.deleteEarning);

export default router;
