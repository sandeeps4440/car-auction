const db = require('../database');
const bcrypt = require('bcryptjs');

// Create multiple test bidders
const createTestBidders = (req, res) => {
  const { count = 5 } = req.body;

  let created = 0;
  const bidderNames = [];

  const createBidder = (index) => {
    if (index > count) {
      return res.json({
        message: `Created ${created} test bidders successfully`,
        bidders: bidderNames
      });
    }

    const username = `AutoBidder${index}`;
    const email = `autobidder${index}@test.com`;
    const password = `password${index}`;
    const hashedPassword = bcrypt.hashSync(password, 10);

    db.run(
      'INSERT OR IGNORE INTO users (username, email, password, is_admin) VALUES (?, ?, ?, ?)',
      [username, email, hashedPassword, 0],
      function (err) {
        if (!err && this.changes > 0) {
          created++;
          bidderNames.push(username);
        }
        createBidder(index + 1);
      }
    );
  };

  createBidder(1);
};

// Auto-place bids on all active auctions
const autoBidOnAuctions = (req, res) => {
  const { maxBidsPerAuction = 3, bidIncrement = 200 } = req.body;

  // Get all active auctions
  db.all(
    'SELECT id, starting_price, current_highest_bid FROM auctions WHERE status = ?',
    ['active'],
    (err, auctions) => {
      if (err || !auctions || auctions.length === 0) {
        return res.json({ message: 'No active auctions found' });
      }

      // Get all auto bidders
      db.all(
        'SELECT id, username FROM users WHERE username LIKE ? AND is_admin = 0',
        ['AutoBidder%'],
        (err, bidders) => {
          if (err || !bidders || bidders.length === 0) {
            return res.json({ message: 'No auto bidders found. Create bidders first.' });
          }

          let totalBidsPlaced = 0;
          let auctionsProcessed = 0;

          auctions.forEach((auction) => {
            let bidsForThisAuction = 0;
            const currentHighest = auction.current_highest_bid || auction.starting_price;

            // Get current bids for this auction
            db.get(
              'SELECT COUNT(*) as bidCount FROM bids WHERE auction_id = ?',
              [auction.id],
              (err, result) => {
                const currentBidCount = result?.bidCount || 0;

                // Place random number of bids (up to maxBidsPerAuction)
                const bidsToPlace = Math.floor(Math.random() * (maxBidsPerAuction + 1));

                for (let i = 0; i < bidsToPlace; i++) {
                  const randomBidder = bidders[Math.floor(Math.random() * bidders.length)];
                  const bidAmount = currentHighest + (bidIncrement * (i + 1));

                  db.run(
                    'INSERT INTO bids (auction_id, user_id, bid_amount) VALUES (?, ?, ?)',
                    [auction.id, randomBidder.id, bidAmount],
                    function (err) {
                      if (!err) {
                        bidsForThisAuction++;
                        totalBidsPlaced++;

                        // Update auction with highest bid
                        db.run(
                          'UPDATE auctions SET current_highest_bid = ?, highest_bidder_id = ? WHERE id = ?',
                          [bidAmount, randomBidder.id, auction.id],
                          () => {
                            // Bid placed successfully
                          }
                        );
                      }
                    }
                  );
                }

                auctionsProcessed++;
                if (auctionsProcessed === auctions.length) {
                  // All auctions processed
                  setTimeout(() => {
                    res.json({
                      message: 'Auto-bidding completed',
                      totalBidsPlaced,
                      auctionsUpdated: auctions.length,
                      bidders: bidders.length
                    });
                  }, 1000);
                }
              }
            );
          });
        }
      );
    }
  );
};

// Start continuous auto-bidding (runs every X seconds)
const startContinuousAutoBidding = (req, res) => {
  const { intervalSeconds = 10, maxBidsPerAuction = 3, bidIncrement = 200 } = req.body;

  res.json({
    message: 'Continuous auto-bidding started',
    interval: `${intervalSeconds} seconds`,
    config: { maxBidsPerAuction, bidIncrement }
  });

  // Set interval to place bids
  const bidInterval = setInterval(() => {
    // Get all active auctions
    db.all(
      'SELECT id, starting_price, current_highest_bid FROM auctions WHERE status = ?',
      ['active'],
      (err, auctions) => {
        if (!auctions || auctions.length === 0) {
          clearInterval(bidInterval);
          return;
        }

        // Get all auto bidders
        db.all(
          'SELECT id, username FROM users WHERE username LIKE ? AND is_admin = 0',
          ['AutoBidder%'],
          (err, bidders) => {
            if (!bidders || bidders.length === 0) return;

            auctions.forEach((auction) => {
              const currentHighest = auction.current_highest_bid || auction.starting_price;
              const randomBidder = bidders[Math.floor(Math.random() * bidders.length)];
              const bidAmount = currentHighest + bidIncrement;

              db.run(
                'INSERT INTO bids (auction_id, user_id, bid_amount) VALUES (?, ?, ?)',
                [auction.id, randomBidder.id, bidAmount],
                function (err) {
                  if (!err) {
                    db.run(
                      'UPDATE auctions SET current_highest_bid = ?, highest_bidder_id = ? WHERE id = ?',
                      [bidAmount, randomBidder.id, auction.id]
                    );
                  }
                }
              );
            });
          }
        );
      }
    );
  }, intervalSeconds * 1000);

  // Store interval ID for cleanup (in production, use a proper queue)
  global.autoBidInterval = bidInterval;
};

// Stop continuous auto-bidding
const stopContinuousAutoBidding = (req, res) => {
  if (global.autoBidInterval) {
    clearInterval(global.autoBidInterval);
    global.autoBidInterval = null;
    res.json({ message: 'Continuous auto-bidding stopped' });
  } else {
    res.json({ message: 'No auto-bidding in progress' });
  }
};

// Get all auto bidders
const getAutoBidders = (req, res) => {
  db.all(
    'SELECT id, username, email, created_at FROM users WHERE username LIKE ? AND is_admin = 0 ORDER BY created_at DESC',
    ['AutoBidder%'],
    (err, bidders) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(bidders || []);
    }
  );
};

module.exports = {
  createTestBidders,
  autoBidOnAuctions,
  startContinuousAutoBidding,
  stopContinuousAutoBidding,
  getAutoBidders
};
