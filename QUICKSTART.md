# Quick Start Guide

## 5-Minute Setup

### Step 1: Install Dependencies

```bash
# Terminal 1 - Backend
cd backend
npm install

# Terminal 2 - Frontend
cd frontend
npm install
```

### Step 2: Start the Backend

```bash
# In backend directory
npm start
```

You should see: `Car Auction API running on http://localhost:5000`

### Step 3: Start the Frontend

```bash
# In frontend directory (new terminal)
npm start
```

Application opens at `http://localhost:3000`

## First Time Setup

### Create Admin Account

1. Register a new account through the UI
2. Then manually update the database:

```bash
sqlite3 backend/auction.db
UPDATE users SET is_admin = 1 WHERE username = 'your_username';
```

### Add Sample Cars

Use the Admin Panel to add cars:
1. Fill in car details
2. Set starting price
3. Click "Add Car"

### Start an Auction

1. Go to "Admin Panel" → "Start Auction"
2. Enter the car ID (from the car you just added)
3. Set start and end times
4. Click "Start Auction"

### Test Bidding

1. Create another user account
2. Log in with that account
3. Click "Place Bid" on an active auction
4. Enter bid amount
5. Confirm

## Default Testing Credentials

After setup, you can:
1. Register multiple test accounts
2. Create test cars and auctions
3. Place test bids with different accounts

## Common Issues

**Backend won't start**
- Ensure Node.js is installed: `node --version`
- Check port 5000 is available
- Try: `npm install` again

**Frontend can't connect**
- Wait for backend to start first
- Check CORS is enabled
- Verify `http://localhost:5000/api/health` responds

**Database errors**
- Delete `backend/auction.db` if it has corruption
- Restart backend to recreate schema

## Next Steps

1. Explore the code structure
2. Customize styling in `frontend/src/App.css`
3. Add more features using the API
4. Read the full README.md for detailed documentation
