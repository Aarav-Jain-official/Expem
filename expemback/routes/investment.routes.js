import express from 'express';
import portfolioController from '../controllers/invetsment.controller.js';
import { verifyJWT } from '../middleware/auth.middleware.js';

const router = express.Router();

// All routes require authentication
router.use(verifyJWT);

// GET /api/portfolio - Get user's portfolio
router.get('/', portfolioController.getPortfolio);

// GET /api/portfolio/summary - Get portfolio summary with analytics
router.get('/summary', portfolioController.getPortfolioSummary);

// GET /api/portfolio/types - Get available investment types
router.get('/types', portfolioController.getInvestmentTypes);

// GET /api/portfolio/type/:type - Get investments by type
router.get('/type/:type', portfolioController.getInvestmentsByType);

// GET /api/portfolio/market - Get market summary (gold, silver prices)
router.get('/market', portfolioController.getMarketSummary);

// POST /api/portfolio/investments - Add new investment
router.post('/investments', portfolioController.addInvestment);

// PUT /api/portfolio/investments/:investmentId - Update investment
router.put('/investments/:investmentId', portfolioController.updateInvestment);

// DELETE /api/portfolio/investments/:investmentId - Remove investment
router.delete('/investments/:investmentId', portfolioController.removeInvestment);

export default router;
