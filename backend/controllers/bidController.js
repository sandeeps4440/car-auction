const db = require('../database');

const placeBid = (req, res) => {
  const { auction_id, bid_amount } = req.body;
  const user_id = req.userId;

  if (!auction_id || !bid_amount) {
    return res.status(400).json({ error: 'auction_id and bid_amount are required' });
  }

  db.get(
    `SELECT a.*, c.starting_price FROM auctions a
     JOIN cars c ON a.car_id = c.id
     WHERE a.id = ?`,
    [auction_id],
    (err, auction) => {
      if (err || !auction) {
        return res.status(404).json({ error: 'Auction not found' });
      }

      if (auction.status !== 'active') {
        return res.status(400).json({ error: 'Auction is not active' });
      }

      // Validate bid amount
      const currentHighestBid = auction.current_highest_bid || 0;
      const minimumBid = Math.max(currentHighestBid + 100, auction.starting_price);
      if (bid_amount < minimumBid) {
        return res.status(400).json({ 
          error: `Bid must be at least ${minimumBid}`,
          current_highest_bid: currentHighestBid,
          minimum_bid: minimumBid
        });
      }

      // Record the bid
      db.run(
        'INSERT INTO bids (auction_id, user_id, bid_amount) VALUES (?, ?, ?)',
        [auction_id, user_id, bid_amount],
        function (err) {
          if (err) {
            return res.status(500).json({ error: 'Failed to place bid' });
          }

          // Update auction with highest bid
          db.run(
            `UPDATE auctions SET current_highest_bid = ?, highest_bidder_id = ?
             WHERE id = ?`,
            [bid_amount, user_id, auction_id],
            (err) => {
              if (err) {
                return res.status(500).json({ error: 'Failed to update auction' });
              }

              res.json({
                message: 'Bid placed successfully',
                bid: {
                  id: this.lastID,
                  auction_id,
                  user_id,
                  bid_amount
                }
              });
            }
          );
        }
      );
    }
  );
};

const getAuctionBids = (req, res) => {
  const { auction_id } = req.params;

  db.all(
    `SELECT b.*, u.username FROM bids b
     JOIN users u ON b.user_id = u.id
     WHERE b.auction_id = ?
     ORDER BY b.bid_amount DESC`,
    [auction_id],
    (err, bids) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(bids || []);
    }
  );
};

const getUserBids = (req, res) => {
  const user_id = req.userId;

  db.all(
    `SELECT b.*, a.id as auction_id, c.name as car_name, c.model as car_model FROM bids b
     JOIN auctions a ON b.auction_id = a.id
     JOIN cars c ON a.car_id = c.id
     WHERE b.user_id = ?
     ORDER BY b.created_at DESC`,
    [user_id],
    (err, bids) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(bids || []);
    }
  );
};

module.exports = { placeBid, getAuctionBids, getUserBids };
