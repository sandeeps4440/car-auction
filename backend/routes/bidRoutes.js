const express = require('express');
const router = express.Router();
const { placeBid, getAuctionBids, getUserBids } = require('../controllers/bidController');
const { authMiddleware } = require('../middleware/auth');

router.post('/', authMiddleware, placeBid);
router.get('/auction/:auction_id', getAuctionBids);
router.get('/user/my-bids', authMiddleware, getUserBids);

module.exports = router;
