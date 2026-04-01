const express = require('express');
const router = express.Router();
const {
  startAuction,
  cancelAuction,
  getActiveAuctions,
  getAuctionById,
  endAuction,
  getCompletedAuctions,
  getUserWonCars
} = require('../controllers/auctionController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// More specific routes first
router.get('/completed', getCompletedAuctions);
router.get('/won/user', authMiddleware, getUserWonCars);
router.post('/admin/cancel', authMiddleware, adminMiddleware, cancelAuction);
router.post('/admin/end', authMiddleware, adminMiddleware, endAuction);

// Generic routes last
router.get('/', getActiveAuctions);
router.get('/:id', getAuctionById);
router.post('/', authMiddleware, adminMiddleware, startAuction);

module.exports = router;
