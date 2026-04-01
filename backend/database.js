const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, 'auction.db'), (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

function initializeDatabase() {
  db.serialize(() => {
    // Users table
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        is_admin BOOLEAN DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Cars table
    db.run(`
      CREATE TABLE IF NOT EXISTS cars (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        model TEXT NOT NULL,
        year INTEGER NOT NULL,
        description TEXT,
        starting_price REAL NOT NULL,
        image_url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Auctions table
    db.run(`
      CREATE TABLE IF NOT EXISTS auctions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        car_id INTEGER NOT NULL,
        status TEXT DEFAULT 'pending',
        start_time DATETIME,
        end_time DATETIME,
        current_highest_bid REAL DEFAULT 0,
        highest_bidder_id INTEGER,
        created_by INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (car_id) REFERENCES cars(id),
        FOREIGN KEY (highest_bidder_id) REFERENCES users(id),
        FOREIGN KEY (created_by) REFERENCES users(id)
      )
    `);

    // Bids table
    db.run(`
      CREATE TABLE IF NOT EXISTS bids (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        auction_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        bid_amount REAL NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (auction_id) REFERENCES auctions(id),
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);

    // Sold cars table
    db.run(`
      CREATE TABLE IF NOT EXISTS sold_cars (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        car_id INTEGER NOT NULL,
        auction_id INTEGER NOT NULL,
        winner_id INTEGER NOT NULL,
        final_price REAL NOT NULL,
        sold_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (car_id) REFERENCES cars(id),
        FOREIGN KEY (auction_id) REFERENCES auctions(id),
        FOREIGN KEY (winner_id) REFERENCES users(id)
      )
    `);

    // Create indexes for better performance
    db.run('CREATE INDEX IF NOT EXISTS idx_auctions_status ON auctions(status)');
    db.run('CREATE INDEX IF NOT EXISTS idx_auctions_car_id ON auctions(car_id)');
    db.run('CREATE INDEX IF NOT EXISTS idx_bids_auction_id ON bids(auction_id)');
    db.run('CREATE INDEX IF NOT EXISTS idx_bids_user_id ON bids(user_id)');
  });
}

module.exports = db;
