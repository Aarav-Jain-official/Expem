import Portfolio from '../models/investment.model.js';


// Helper functions for REAL-TIME data only

// Yahoo Finance for stocks (Real-time only)
const getStockPriceYahoo = async (symbol) => {
  try {
    const yahooSymbol = `${symbol}.NS`; // NSE stocks
    const response = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${yahooSymbol}`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('Response is not JSON');
    }
    
    const data = await response.json();
    
    if (data.chart?.result?.[0]?.meta?.regularMarketPrice) {
      return data.chart.result[0].meta.regularMarketPrice;
    }
    
    throw new Error('Real-time price data not available');
  } catch (error) {
    console.error(`Real-time data unavailable for ${symbol}:`, error.message);
    return null; // No fallback, return null if real-time data fails
  }
};

// BSE alternative for stocks
const getStockPriceBSE = async (symbol) => {
  try {
    const bseSymbol = `${symbol}.BO`; // BSE stocks
    const response = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${bseSymbol}`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('Response is not JSON');
    }
    
    const data = await response.json();
    
    if (data.chart?.result?.[0]?.meta?.regularMarketPrice) {
      return data.chart.result[0].meta.regularMarketPrice;
    }
    
    throw new Error('Real-time price data not available');
  } catch (error) {
    console.error(`BSE real-time data unavailable for ${symbol}:`, error.message);
    return null;
  }
};

// Main stock price function - Real-time only
const getStockPrice = async (symbol) => {
  try {
    // Try NSE first
    let price = await getStockPriceYahoo(symbol);
    if (price && price > 0) return price;

    // Try BSE as alternative
    price = await getStockPriceBSE(symbol);
    if (price && price > 0) return price;

    // No fallback - return null if real-time data unavailable
    console.warn(`Real-time data unavailable for ${symbol}`);
    return null;
  } catch (error) {
    console.error(`Error fetching real-time stock price for ${symbol}:`, error.message);
    return null;
  }
};

// Gold price function - Real-time only
const getGoldPrice = async () => {
  try {
    const response = await fetch(
      'https://query1.finance.yahoo.com/v8/finance/chart/GC=F',
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('Response is not JSON');
    }
    
    const data = await response.json();
    
    if (data.chart?.result?.[0]?.meta?.regularMarketPrice) {
      const goldPriceUSD = data.chart.result[0].meta.regularMarketPrice;
      // Convert USD to INR and troy ounce to gram
      const goldPriceINR = (goldPriceUSD * 89) / 31.1035;
      return Math.round(goldPriceINR);
    }
    
    throw new Error('Real-time gold price data not available');
  } catch (error) {
    console.error('Real-time gold price unavailable:', error.message);
    return null; // No fallback
  }
};

// Silver price function - Real-time only
const getSilverPrice = async () => {
  try {
    const response = await fetch(
      'https://query1.finance.yahoo.com/v8/finance/chart/SI=F',
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('Response is not JSON');
    }
    
    const data = await response.json();
    
    if (data.chart?.result?.[0]?.meta?.regularMarketPrice) {
      const silverPriceUSD = data.chart.result[0].meta.regularMarketPrice;
      // Convert USD to INR and troy ounce to gram
      const silverPriceINR = (silverPriceUSD * 82) / 31.1035;
      return Math.round(silverPriceINR);
    }
    
    throw new Error('Real-time silver price data not available');
  } catch (error) {
    console.error('Real-time silver price unavailable:', error.message);
    return null; // No fallback
  }
};

// Updated controller functions with real-time data only
const getPortfolio = async (req, res) => {
  try {
    const userId = req.user._id;
    let portfolio = await Portfolio.findOne({ userId });
    
    if (!portfolio) {
      portfolio = new Portfolio({ userId, investments: [] });
      await portfolio.save();
    }

    const failedPriceUpdates = [];

    // Update current prices for all investments - real-time only
    for (let investment of portfolio.investments) {
      let newPrice = null;
      
      switch (investment.type) {
        case 'stock':
          newPrice = await getStockPrice(investment.symbol);
          break;
        case 'gold':
          newPrice = await getGoldPrice();
          break;
        case 'silver':
          newPrice = await getSilverPrice();
          break;
      }

      if (newPrice !== null && newPrice > 0) {
        investment.currentPrice = newPrice;
        investment.lastUpdated = new Date();
      } else {
        // Track failed updates but don't change the price
        failedPriceUpdates.push({
          symbol: investment.symbol,
          type: investment.type,
          reason: 'Real-time data unavailable'
        });
        console.warn(`Could not update real-time price for ${investment.symbol} (${investment.type})`);
      }
    }

    // Calculate portfolio totals only for investments with valid prices
    const validInvestments = portfolio.investments.filter(inv => inv.currentPrice > 0);
    
    portfolio.totalValue = validInvestments.reduce((sum, inv) => 
      sum + (inv.currentPrice * inv.quantity), 0);
    
    portfolio.totalGainLoss = validInvestments.reduce((sum, inv) => 
      sum + ((inv.currentPrice - inv.purchasePrice) * inv.quantity), 0);

    portfolio.updatedAt = new Date();
    await portfolio.save();

    // Include information about failed price updates
    const response = {
      success: true,
      data: portfolio,
      message: 'Portfolio fetched successfully'
    };

    if (failedPriceUpdates.length > 0) {
      response.warnings = {
        message: 'Some real-time prices could not be updated',
        failed_updates: failedPriceUpdates
      };
    }

    res.status(200).json(response);
  } catch (error) {
    console.error('Get portfolio error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch portfolio',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

const addInvestment = async (req, res) => {
  try {
    const userId = req.user._id;
    const { symbol, type, quantity, purchasePrice, purchaseDate } = req.body;

    // Validation
    if (!symbol || !type || !quantity || !purchasePrice || !purchaseDate) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    if (quantity <= 0 || purchasePrice <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity and purchase price must be greater than 0'
      });
    }

    let portfolio = await Portfolio.findOne({ userId });
    if (!portfolio) {
      portfolio = new Portfolio({ userId, investments: [] });
    }

    // Get current price - real-time only
    let currentPrice = null;
    switch (type) {
      case 'stock':
        currentPrice = await getStockPrice(symbol);
        break;
      case 'gold':
        currentPrice = await getGoldPrice();
        break;
      case 'silver':
        currentPrice = await getSilverPrice();
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid investment type'
        });
    }

    if (currentPrice === null || currentPrice <= 0) {
      return res.status(503).json({
        success: false,
        message: `Real-time price data for ${symbol} (${type}) is currently unavailable. Please try again later.`,
        error_code: 'REALTIME_DATA_UNAVAILABLE'
      });
    }

    const newInvestment = {
      symbol: symbol.toUpperCase(),
      type,
      quantity: parseFloat(quantity),
      purchasePrice: parseFloat(purchasePrice),
      purchaseDate: new Date(purchaseDate),
      currentPrice
    };

    portfolio.investments.push(newInvestment);
    
    // Recalculate totals
    const validInvestments = portfolio.investments.filter(inv => inv.currentPrice > 0);
    portfolio.totalValue = validInvestments.reduce((sum, inv) => 
      sum + (inv.currentPrice * inv.quantity), 0);
    
    portfolio.totalGainLoss = validInvestments.reduce((sum, inv) => 
      sum + ((inv.currentPrice - inv.purchasePrice) * inv.quantity), 0);

    await portfolio.save();

    res.status(201).json({
      success: true,
      data: portfolio,
      message: 'Investment added successfully with real-time price data'
    });
  } catch (error) {
    console.error('Add investment error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to add investment',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

const getMarketSummary = async (req, res) => {
  try {
    const goldPrice = await getGoldPrice();
    const silverPrice = await getSilverPrice();
    
    // Check if real-time data is available
    if (goldPrice === null && silverPrice === null) {
      return res.status(503).json({
        success: false,
        message: 'Real-time market data is currently unavailable',
        error_code: 'REALTIME_DATA_UNAVAILABLE'
      });
    }

    const marketData = {
      lastUpdated: new Date(),
      currency: 'INR',
      data_source: 'real-time'
    };

    if (goldPrice !== null) {
      marketData.gold = goldPrice;
    } else {
      marketData.gold_status = 'Real-time data unavailable';
    }

    if (silverPrice !== null) {
      marketData.silver = silverPrice;
    } else {
      marketData.silver_status = 'Real-time data unavailable';
    }
    
    res.status(200).json({
      success: true,
      data: marketData,
      message: 'Market summary fetched successfully'
    });
  } catch (error) {
    console.error('Get market summary error:', error);
    res.status(503).json({ 
      success: false,
      message: 'Real-time market data is currently unavailable',
      error_code: 'REALTIME_DATA_UNAVAILABLE',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Service temporarily unavailable'
    });
  }
};

// Keep all other existing functions unchanged
const getPortfolioSummary = async (req, res) => {
  try {
    const userId = req.user._id;
    const portfolio = await Portfolio.findOne({ userId });
    
    if (!portfolio) {
      return res.status(200).json({
        success: true,
        data: {
          totalValue: 0,
          totalGainLoss: 0,
          investmentCount: 0,
          topPerformer: null,
          worstPerformer: null
        }
      });
    }

    // Only include investments with valid current prices
    const validInvestments = portfolio.investments.filter(inv => inv.currentPrice > 0);
    
    let topPerformer = null;
    let worstPerformer = null;
    let maxGain = -Infinity;
    let maxLoss = Infinity;

    validInvestments.forEach(inv => {
      const gainLoss = (inv.currentPrice - inv.purchasePrice) / inv.purchasePrice;
      if (gainLoss > maxGain) {
        maxGain = gainLoss;
        topPerformer = inv;
      }
      if (gainLoss < maxLoss) {
        maxLoss = gainLoss;
        worstPerformer = inv;
      }
    });

    res.status(200).json({
      success: true,
      data: {
        totalValue: portfolio.totalValue,
        totalGainLoss: portfolio.totalGainLoss,
        investmentCount: validInvestments.length,
        totalInvestments: portfolio.investments.length,
        topPerformer: topPerformer ? {
          symbol: topPerformer.symbol,
          type: topPerformer.type,
          gainPercentage: (maxGain * 100).toFixed(2)
        } : null,
        worstPerformer: worstPerformer ? {
          symbol: worstPerformer.symbol,
          type: worstPerformer.type,
          lossPercentage: (maxLoss * 100).toFixed(2)
        } : null
      }
    });
  } catch (error) {
    console.error('Get portfolio summary error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch portfolio summary',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

const getInvestmentTypes = async (req, res) => {
  try {
    const types = [
      { value: 'stock', label: 'Stock', description: 'Equity shares of companies' },
      { value: 'gold', label: 'Gold', description: 'Precious metal investment' },
      { value: 'silver', label: 'Silver', description: 'Precious metal investment' }
    ];

    res.status(200).json({
      success: true,
      data: types
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch investment types',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

const getInvestmentsByType = async (req, res) => {
  try {
    const userId = req.user._id;
    const { type } = req.params;
    
    const portfolio = await Portfolio.findOne({ userId });
    
    if (!portfolio) {
      return res.status(200).json({
        success: true,
        data: []
      });
    }

    const investments = portfolio.investments.filter(inv => inv.type === type);
    
    res.status(200).json({
      success: true,
      data: investments,
      count: investments.length
    });
  } catch (error) {
    console.error('Get investments by type error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch investments by type',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

const updateInvestment = async (req, res) => {
  try {
    const userId = req.user._id;
    const { investmentId } = req.params;
    const { quantity, purchasePrice, purchaseDate } = req.body;

    const portfolio = await Portfolio.findOne({ userId });
    if (!portfolio) {
      return res.status(404).json({
        success: false,
        message: 'Portfolio not found'
      });
    }

    const investmentIndex = portfolio.investments.findIndex(
      inv => inv._id.toString() === investmentId
    );

    if (investmentIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Investment not found'
      });
    }

    // Update investment details
    if (quantity !== undefined) portfolio.investments[investmentIndex].quantity = parseFloat(quantity);
    if (purchasePrice !== undefined) portfolio.investments[investmentIndex].purchasePrice = parseFloat(purchasePrice);
    if (purchaseDate !== undefined) portfolio.investments[investmentIndex].purchaseDate = new Date(purchaseDate);

    // Recalculate totals with valid investments only
    const validInvestments = portfolio.investments.filter(inv => inv.currentPrice > 0);
    portfolio.totalValue = validInvestments.reduce((sum, inv) => 
      sum + (inv.currentPrice * inv.quantity), 0);
    
    portfolio.totalGainLoss = validInvestments.reduce((sum, inv) => 
      sum + ((inv.currentPrice - inv.purchasePrice) * inv.quantity), 0);

    await portfolio.save();

    res.status(200).json({
      success: true,
      data: portfolio,
      message: 'Investment updated successfully'
    });
  } catch (error) {
    console.error('Update investment error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to update investment',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

const removeInvestment = async (req, res) => {
  try {
    const userId = req.user._id;
    const { investmentId } = req.params;
    
    const portfolio = await Portfolio.findOne({ userId });
    if (!portfolio) {
      return res.status(404).json({
        success: false,
        message: 'Portfolio not found'
      });
    }

    const initialLength = portfolio.investments.length;
    portfolio.investments = portfolio.investments.filter(
      inv => inv._id.toString() !== investmentId
    );

    if (portfolio.investments.length === initialLength) {
      return res.status(404).json({
        success: false,
        message: 'Investment not found'
      });
    }

    // Recalculate totals with valid investments only
    const validInvestments = portfolio.investments.filter(inv => inv.currentPrice > 0);
    portfolio.totalValue = validInvestments.reduce((sum, inv) => 
      sum + (inv.currentPrice * inv.quantity), 0);
    
    portfolio.totalGainLoss = validInvestments.reduce((sum, inv) => 
      sum + ((inv.currentPrice - inv.purchasePrice) * inv.quantity), 0);
    
    await portfolio.save();

    res.status(200).json({
      success: true,
      data: portfolio,
      message: 'Investment removed successfully'
    });
  } catch (error) {
    console.error('Remove investment error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to remove investment',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Export all controller functions
export default {
  getPortfolio,
  getPortfolioSummary,
  getInvestmentTypes,
  getInvestmentsByType,
  addInvestment,
  updateInvestment,
  removeInvestment,
  getMarketSummary
};
