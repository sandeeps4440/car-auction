const db = require('../database');

const startAuction = (req, res) => {
  const { car_id, start_time, end_time } = req.body;

  if (!car_id || !start_time || !end_time) {
    return res.status(400).json({ error: 'car_id, start_time, and end_time are required' });
  }

  // Check if car exists
  db.get('SELECT * FROM cars WHERE id = ?', [car_id], (err, car) => {
    if (err || !car) {
      return res.status(404).json({ error: 'Car not found' });
    }

    // Check if car already has active auction
    db.get(
      'SELECT * FROM auctions WHERE car_id = ? AND status = ?',
      [car_id, 'active'],
      (err, existingAuction) => {
        if (existingAuction) {
          return res.status(400).json({ error: 'Car already has an active auction' });
        }

        db.run(
          `INSERT INTO auctions (car_id, status, start_time, end_time, created_by)
           VALUES (?, ?, ?, ?, ?)`,
          [car_id, 'active', start_time, end_time, req.userId],
          function (err) {
            if (err) {
              return res.status(500).json({ error: 'Failed to start auction' });
            }

            res.json({
              message: 'Auction started successfully',
              auction: {
                id: this.lastID,
                car_id,
                status: 'active',
                start_time,
                end_time,
                current_highest_bid: 0
              }
            });
          }
        );
      }
    );
  });
};

const cancelAuction = (req, res) => {
  const { auction_id } = req.body;

  db.run(
    'UPDATE auctions SET status = ? WHERE id = ?',
    ['cancelled', auction_id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to cancel auction' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Auction not found' });
      }

      res.json({ message: 'Auction cancelled successfully' });
    }
  );
};

const getActiveAuctions = (req, res) => {
  db.all(
    `SELECT a.*, c.name, c.model, c.year, c.description, c.starting_price, c.image_url,
            u.username as highest_bidder_name
     FROM auctions a
     JOIN cars c ON a.car_id = c.id
     LEFT JOIN users u ON a.highest_bidder_id = u.id
     WHERE a.status = 'active'
     ORDER BY a.end_time ASC`,
    (err, auctions) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(auctions || []);
    }
  );
};

const getAuctionById = (req, res) => {
  const { id } = req.params;

  db.get(
    `SELECT a.*, c.name, c.model, c.year, c.description, c.starting_price, c.image_url,
            u.username as highest_bidder_name
     FROM auctions a
     JOIN cars c ON a.car_id = c.id
     LEFT JOIN users u ON a.highest_bidder_id = u.id
     WHERE a.id = ?`,
    [id],
    (err, auction) => {
      if (err || !auction) {
        return res.status(404).json({ error: 'Auction not found' });
      }
      res.json(auction);
    }
  );
};

const endAuction = (req, res) => {
  const { auction_id } = req.body;

  db.get(
    `SELECT a.*, c.id as car_id FROM auctions a
     JOIN cars c ON a.car_id = c.id
     WHERE a.id = ?`,
    [auction_id],
    (err, auction) => {
      if (err || !auction) {
        return res.status(404).json({ error: 'Auction not found' });
      }

      if (!auction.highest_bidder_id) {
        // No bids, just mark as completed
        db.run(
          'UPDATE auctions SET status = ? WHERE id = ?',
          ['completed', auction_id],
          (err) => {
            if (err) {
              return res.status(500).json({ error: 'Failed to end auction' });
            }
            res.json({ message: 'Auction ended (no winner)' });
          }
        );
        return;
      }

      // Mark car as sold
      db.run(
        `INSERT INTO sold_cars (car_id, auction_id, winner_id, final_price)
         VALUES (?, ?, ?, ?)`,
        [auction.car_id, auction_id, auction.highest_bidder_id, auction.current_highest_bid],
        (err) => {
          if (err) {
            return res.status(500).json({ error: 'Failed to record sold car' });
          }

          db.run(
            'UPDATE auctions SET status = ? WHERE id = ?',
            ['completed', auction_id],
            (err) => {
              if (err) {
                return res.status(500).json({ error: 'Failed to end auction' });
              }

              res.json({
                message: 'Auction ended successfully',
                winner: {
                  bidder_id: auction.highest_bidder_id,
                  bidder_name: auction.highest_bidder_name,
                  winning_bid: auction.current_highest_bid
                }
              });
            }
          );
        }
      );
    }
  );
};

const getCompletedAuctions = (req, res) => {
  db.all(
    `SELECT a.*, c.name, c.model, c.year, c.description, c.starting_price, c.image_url,
            u.username as highest_bidder_name, sc.winner_id, sc.final_price
     FROM auctions a
     JOIN cars c ON a.car_id = c.id
     LEFT JOIN users u ON a.highest_bidder_id = u.id
     LEFT JOIN sold_cars sc ON a.id = sc.auction_id
     WHERE a.status = 'completed'
     ORDER BY a.end_time DESC`,
    (err, auctions) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(auctions || []);
    }
  );
};

const getUserWonCars = (req, res) => {
  db.all(
    `SELECT sc.id, sc.final_price, sc.sold_at, a.id as auction_id, a.end_time, 
            c.id as car_id, c.name, c.model, c.year, c.description, c.starting_price, c.image_url
     FROM sold_cars sc
     JOIN cars c ON sc.car_id = c.id
     JOIN auctions a ON sc.auction_id = a.id
     WHERE sc.winner_id = ?
     ORDER BY sc.sold_at DESC`,
    [req.userId],
    (err, cars) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(cars || []);
    }
  );
};

module.exports = { startAuction, cancelAuction, getActiveAuctions, getAuctionById, endAuction, getCompletedAuctions, getUserWonCars };
