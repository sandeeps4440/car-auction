const express = require('express');
const router = express.Router();
const {
  createTestBidders,
  autoBidOnAuctions,
  startContinuousAutoBidding,
  stopContinuousAutoBidding,
  getAutoBidders
} = require('../controllers/autoBidderController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// Create test bidders
router.post('/create-bidders', authMiddleware, adminMiddleware, createTestBidders);

// Auto-bid on active auctions (one time)
router.post('/bid-once', authMiddleware, adminMiddleware, autoBidOnAuctions);

// Start continuous automatic bidding
router.post('/start-continuous', authMiddleware, adminMiddleware, startContinuousAutoBidding);

// Stop continuous automatic bidding
router.post('/stop-continuous', authMiddleware, adminMiddleware, stopContinuousAutoBidding);

// Get all auto bidders
router.get('/list', authMiddleware, adminMiddleware, getAutoBidders);

module.exports = router;
