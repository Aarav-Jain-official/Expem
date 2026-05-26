import express from 'express';
import dashboardController from '../controllers/dashboard.controller.js';
import { verifyJWT } from '../middleware/auth.middleware.js';

const router = express.Router();

// All routes require authentication
router.use(verifyJWT);

// GET /api/v1/dashboard - Get comprehensive dashboard data
router.get('/', dashboardController.getDashboardData);

export default router;
