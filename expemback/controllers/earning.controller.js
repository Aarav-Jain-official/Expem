// controllers/earningsController.js
import { Transaction } from "../models/trasact.model.js";
import mongoose from 'mongoose';

const EARNINGS_CATEGORIES = ['salary', 'investment return', 'bonus', 'freelance', 'other'];

export const earningsController = {
  // Get all earnings (credit transactions) for a user
  getAllEarnings: async (req, res) => {
    try {
      const userId = req.user.id;
      const { 
        category, 
        startDate, 
        endDate, 
        page = 1, 
        limit = 10 
      } = req.query;

      // Build filter object
      const filters = { userId, type: 'credit' };
      
      if (category && EARNINGS_CATEGORIES.includes(category)) {
        filters.category = category;
      }
      
      if (startDate && endDate) {
        filters.date = {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        };
      }

      // Calculate pagination
      const skip = (page - 1) * limit;
      
      const earnings = await Transaction.find(filters)
        .sort({ date: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate('userId', 'name email');

      const totalEarnings = earnings.reduce((sum, transaction) => sum + transaction.amount, 0);
      const totalCount = await Transaction.countDocuments(filters);

      res.status(200).json({
        success: true,
        data: {
          earnings,
          totalEarnings,
          count: earnings.length,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(totalCount / limit),
            totalRecords: totalCount,
            hasNext: page * limit < totalCount,
            hasPrev: page > 1
          }
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching earnings',
        error: error.message
      });
    }
  },

  // Get single earning by ID
  getEarningById: async (req, res) => {
    try {
      const userId = req.user.id;
      const { earningId } = req.params;

      // Validate earning ID
      if (!mongoose.Types.ObjectId.isValid(earningId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid earning ID'
        });
      }

      const earning = await Transaction.findOne({
        _id: earningId,
        userId,
        type: 'credit'
      }).populate('userId', 'name email');

      if (!earning) {
        return res.status(404).json({
          success: false,
          message: 'Earning not found'
        });
      }

      res.status(200).json({
        success: true,
        data: earning
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching earning',
        error: error.message
      });
    }
  },

  // Get earnings by specific category
  getEarningsByCategory: async (req, res) => {
    try {
      const userId = req.user.id;
      const { category } = req.params;

      if (!EARNINGS_CATEGORIES.includes(category)) {
        return res.status(400).json({
          success: false,
          message: `Invalid category. Allowed categories: ${EARNINGS_CATEGORIES.join(', ')}`
        });
      }

      const earnings = await Transaction.find({
        userId,
        type: 'credit',
        category
      })
      .sort({ date: -1 })
      .populate('userId', 'name email');

      const totalEarnings = earnings.reduce((sum, transaction) => sum + transaction.amount, 0);

      res.status(200).json({
        success: true,
        data: {
          earnings,
          totalEarnings,
          count: earnings.length,
          category
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching earnings by category',
        error: error.message
      });
    }
  },

  // Get earnings summary with category breakdown
  getEarningsSummary: async (req, res) => {
    try {
      const userId = req.user.id;
      const { startDate, endDate } = req.query;

      // Build match query
      const matchQuery = {
        userId: new mongoose.Types.ObjectId(userId),
        type: 'credit',
        category: { $in: EARNINGS_CATEGORIES }
      };

      if (startDate && endDate) {
        matchQuery.date = {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        };
      }

      const earningsSummary = await Transaction.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: '$category',
            totalAmount: { $sum: '$amount' },
            count: { $sum: 1 },
            avgAmount: { $avg: '$amount' },
            maxAmount: { $max: '$amount' },
            minAmount: { $min: '$amount' }
          }
        },
        { $sort: { totalAmount: -1 } }
      ]);

      const totalEarnings = earningsSummary.reduce((sum, item) => sum + item.totalAmount, 0);

      res.status(200).json({
        success: true,
        data: {
          summary: earningsSummary,
          totalEarnings,
          totalCount: earningsSummary.reduce((sum, item) => sum + item.count, 0),
          categories: EARNINGS_CATEGORIES,
          dateRange: startDate && endDate ? { startDate, endDate } : null
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching earnings summary',
        error: error.message
      });
    }
  },

  // Get earnings within date range
  getEarningsByDateRange: async (req, res) => {
    try {
      const userId = req.user.id;
      const { startDate, endDate } = req.query;

      if (!startDate || !endDate) {
        return res.status(400).json({
          success: false,
          message: 'Start date and end date are required'
        });
      }

      const earnings = await Transaction.find({
        userId,
        type: 'credit',
        category: { $in: EARNINGS_CATEGORIES },
        date: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      })
      .sort({ date: -1 })
      .populate('userId', 'name email');

      const totalEarnings = earnings.reduce((sum, transaction) => sum + transaction.amount, 0);

      res.status(200).json({
        success: true,
        data: {
          earnings,
          totalEarnings,
          count: earnings.length,
          dateRange: { startDate, endDate }
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching earnings by date range',
        error: error.message
      });
    }
  },

  // Create new earning entry
  createEarning: async (req, res) => {
    try {
      const userId = req.user.id;
      const { description, amount, category, date, status = 'completed' } = req.body;

      // Validate required fields
      if (!description || !amount || !category) {
        return res.status(400).json({
          success: false,
          message: 'Description, amount, and category are required'
        });
      }

      // Validate category
      if (!EARNINGS_CATEGORIES.includes(category)) {
        return res.status(400).json({
          success: false,
          message: `Invalid category. Allowed categories: ${EARNINGS_CATEGORIES.join(', ')}`
        });
      }

      // Validate amount
      if (amount <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Amount must be greater than 0'
        });
      }

      const newEarning = new Transaction({
        userId,
        description: description.trim(),
        amount: Math.abs(amount),
        type: 'credit',
        category,
        date: date ? new Date(date) : new Date(),
        status
      });

      await newEarning.save();
      await newEarning.populate('userId', 'name email');

      res.status(201).json({
        success: true,
        message: 'Earning created successfully',
        data: newEarning
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error creating earning',
        error: error.message
      });
    }
  },

  // Update earning
  updateEarning: async (req, res) => {
    try {
      const userId = req.user.id;
      const { earningId } = req.params;
      const updates = req.body;

      // Validate earning ID
      if (!mongoose.Types.ObjectId.isValid(earningId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid earning ID'
        });
      }

      // Find earning
      const earning = await Transaction.findOne({
        _id: earningId,
        userId,
        type: 'credit'
      });

      if (!earning) {
        return res.status(404).json({
          success: false,
          message: 'Earning not found or you do not have permission to update it'
        });
      }

      // Validate category if provided
      if (updates.category && !EARNINGS_CATEGORIES.includes(updates.category)) {
        return res.status(400).json({
          success: false,
          message: `Invalid category. Allowed categories: ${EARNINGS_CATEGORIES.join(', ')}`
        });
      }

      // Validate amount if provided
      if (updates.amount !== undefined && updates.amount <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Amount must be greater than 0'
        });
      }

      // Update allowed fields
      const allowedUpdates = ['description', 'amount', 'category', 'date', 'status'];
      const updateData = {};
      
      allowedUpdates.forEach(field => {
        if (updates[field] !== undefined) {
          if (field === 'description') {
            updateData[field] = updates[field].trim();
          } else if (field === 'amount') {
            updateData[field] = Math.abs(updates[field]);
          } else if (field === 'date') {
            updateData[field] = new Date(updates[field]);
          } else {
            updateData[field] = updates[field];
          }
        }
      });

      const updatedEarning = await Transaction.findByIdAndUpdate(
        earningId,
        updateData,
        { new: true, runValidators: true }
      ).populate('userId', 'name email');

      res.status(200).json({
        success: true,
        message: 'Earning updated successfully',
        data: updatedEarning
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error updating earning',
        error: error.message
      });
    }
  },

  // Delete earning
  deleteEarning: async (req, res) => {
    try {
      const userId = req.user.id;
      const { earningId } = req.params;

      // Validate earning ID
      if (!mongoose.Types.ObjectId.isValid(earningId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid earning ID'
        });
      }

      // Find and delete earning
      const earning = await Transaction.findOneAndDelete({
        _id: earningId,
        userId,
        type: 'credit'
      });

      if (!earning) {
        return res.status(404).json({
          success: false,
          message: 'Earning not found or you do not have permission to delete it'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Earning deleted successfully',
        data: {
          id: earningId,
          deletedEarning: {
            description: earning.description,
            amount: earning.amount,
            category: earning.category,
            date: earning.date
          }
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error deleting earning',
        error: error.message
      });
    }
  },

  // Bulk delete earnings
  bulkDeleteEarnings: async (req, res) => {
    try {
      const userId = req.user.id;
      const { earningIds } = req.body;

      if (!Array.isArray(earningIds) || earningIds.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Please provide an array of earning IDs'
        });
      }

      // Validate all IDs
      const invalidIds = earningIds.filter(id => !mongoose.Types.ObjectId.isValid(id));
      if (invalidIds.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Some earning IDs are invalid',
          invalidIds
        });
      }

      // Delete multiple earnings
      const result = await Transaction.deleteMany({
        _id: { $in: earningIds },
        userId,
        type: 'credit'
      });

      res.status(200).json({
        success: true,
        message: `${result.deletedCount} earning(s) deleted successfully`,
        data: {
          deletedCount: result.deletedCount,
          requestedCount: earningIds.length
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error bulk deleting earnings',
        error: error.message
      });
    }
  },

  // Get available categories
  getCategories: async (req, res) => {
    try {
      res.status(200).json({
        success: true,
        data: {
          categories: EARNINGS_CATEGORIES
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching categories',
        error: error.message
      });
    }
  }
};
