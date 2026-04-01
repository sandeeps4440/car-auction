# Getting Started - Car Auction Web Application

Welcome to the Car Auction Web Application! This guide will help you understand the project structure and get started quickly.

## 📁 Project Structure Overview

```
auction game/
│
├── README.md                    # Main documentation
├── QUICKSTART.md               # Quick setup guide
├── FEATURES.md                 # Complete feature list
├── API.md                      # API documentation
├── package.json                # Root package.json
├── make-admin.bat              # Windows admin setup
├── make-admin.sh               # Unix admin setup
│
├── backend/                    # Node.js/Express API
│   ├── index.js               # Express server entry point
│   ├── database.js            # SQLite configuration
│   ├── package.json           # Backend dependencies
│   ├── .env                   # Environment variables
│   ├── .env.example          # Environment template
│   │
│   ├── controllers/           # Business logic
│   │   ├── authController.js  # Authentication logic
│   │   ├── carController.js   # Car management
│   │   ├── auctionController.js # Auction operations
│   │   └── bidController.js   # Bidding logic
│   │
│   ├── routes/               # API endpoints
│   │   ├── authRoutes.js     # Auth endpoints
│   │   ├── carRoutes.js      # Car endpoints
│   │   ├── auctionRoutes.js  # Auction endpoints
│   │   └── bidRoutes.js      # Bid endpoints
│   │
│   └── middleware/            # Express middleware
│       └── auth.js            # JWT verification
│
└── frontend/                   # React.js UI
    ├── package.json           # Frontend dependencies
    │
    ├── public/               # Static files
    │   └── index.html        # Main HTML file
    │
    └── src/                  # React source code
        ├── App.js            # Main React component
        ├── App.css           # Main stylesheet
        ├── index.js          # React entry point
        │
        ├── components/       # Reusable components
        │   ├── AuthForm.js   # Login/Register form
        │   ├── AuctionsList.js # Auction grid display
        │   ├── AuctionCard.js  # Individual auction card
        │   ├── AdminPanel.js   # Admin controls
        │   └── UserProfile.js  # User profile page
        │
        └── services/          # API communication
            └── api.js         # Axios API client
```

## 🚀 Quick Start (3 Steps)

### Step 1: Install Dependencies
```bash
cd "auction game"
npm run install-all
```

### Step 2: Start Backend
```bash
npm run start:backend
# Or in a separate terminal:
cd backend && npm start
```

**Expected output:**
```
Car Auction API running on http://localhost:5000
Health check: http://localhost:5000/api/health
```

### Step 3: Start Frontend (new terminal)
```bash
npm run start:frontend
# Or:
cd frontend && npm start
```

**Expected output:**
```
Compiled successfully!
You can now view car-auction-frontend in the browser.
Open http://localhost:3000 to view it
```

## 👤 First Time Setup

### 1. Create Admin Account
First, register through the UI:
1. Go to `http://localhost:3000`
2. Click "Register"
3. Create account with your details
4. Save the username

Then make that user an admin:

**Windows:**
```bash
make-admin.bat your_username
```

**Mac/Linux:**
```bash
chmod +x make-admin.sh
./make-admin.sh your_username
```

### 2. Add Sample Cars
With admin account:
1. Go to "Admin Panel" tab
2. Fill in car details:
   - Name: "Tesla Model 3"
   - Model: "Model 3"
   - Year: 2023
   - Description: "Electric sedan"
   - Starting Price: 35000
   - Image URL: (optional)
3. Click "Add Car"

### 3. Start an Auction
1. Still in Admin Panel
2. Switch to "Start Auction" tab
3. Enter Car ID (from the car you added)
4. Set start time: Now (or future datetime)
5. Set end time: 1 hour from now
6. Click "Start Auction"

### 4. Test Bidding
1. Create a second user account
2. Log in with that account
3. Find the active auction
4. Click "Place Bid"
5. Enter a bid amount meeting minimum
6. Confirm bid

## 📚 File Descriptions

### Backend Controllers

#### authController.js
Handles:
- User registration with password hashing
- Login with JWT token generation
- User profile retrieval

#### carController.js
Handles:
- Get all available cars
- Get specific car details
- Admin car addition

#### auctionController.js
Handles:
- Starting new auctions
- Getting active auctions
- Canceling auctions
- Ending auctions and declaring winners
- Storing sold cars

#### bidController.js
Handles:
- Placing bids with validation
- Getting bids for an auction
- Getting user's bid history
- Minimum bid calculation

### Frontend Components

#### AuthForm.js
- Registration form
- Login form
- Toggle between modes
- Error handling
- Token storage

#### AuctionsList.js
- Fetches all active auctions
- Displays in responsive grid
- Loading/error states

#### AuctionCard.js
- Shows single auction details
- Displays bid history
- Bid placement form
- Auction timer
- Validation feedback

#### AdminPanel.js
- Two-tab interface
- Add cars form
- Start auction form
- Success/error messages

#### UserProfile.js
- Shows username and email
- Displays user's bid history
- Table of all user bids

## 🔑 Key Concepts

### JWT Authentication
- Token issued on login/register
- Stored in browser localStorage
- Sent with each API request
- Expires after 24 hours
- Contains user ID and admin status

### Database Tables

**users** - User accounts and credentials
**cars** - Car inventory
**auctions** - Active/past auctions
**bids** - Individual bid records
**sold_cars** - Archived sold vehicles

### API Flow Example: Bidding

```
1. User clicks "Place Bid"
2. Frontend collects bid amount
3. Sends POST to /api/bids with JWT token
4. Backend validates:
   - Token is valid
   - Auction is active
   - Bid meets minimum
5. Backend inserts bid record
6. Backend updates auction's highest bid
7. Frontend refreshes bid display
8. User sees confirmation
```

## 🛠️ Useful Commands

### Backend Commands
```bash
cd backend

# Start server
npm start

# Start with auto-reload (dev mode)
npm run dev

# Install new package
npm install package-name
```

### Frontend Commands
```bash
cd frontend

# Start dev server
npm start

# Build for production
npm run build

# Install new package
npm install package-name
```

### Database (SQLite)
```bash
cd backend

# Access database CLI
sqlite3 auction.db

# View users
SELECT id, username, email, is_admin FROM users;

# View all auctions
SELECT * FROM auctions;

# Make user admin
UPDATE users SET is_admin = 1 WHERE username = 'username';
```

## 🔧 Configuration

### Backend .env
Located at `backend/.env`:
```
PORT=5000                                          # Server port
JWT_SECRET=your_secret_key_here                  # JWT signing key
NODE_ENV=development                             # Environment
DATABASE_PATH=./auction.db                       # DB location
```

### Frontend API URL
Located at `frontend/src/services/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

Change if backend runs on different port/host.

## 🌐 API Examples

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username":"john",
    "email":"john@example.com",
    "password":"password123"
  }'
```

### Get Active Auctions
```bash
curl http://localhost:5000/api/auctions
```

### Place Bid
```bash
curl -X POST http://localhost:5000/api/bids \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "auction_id":1,
    "bid_amount":50000
  }'
```

See [API.md](API.md) for complete documentation.

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Change port in backend/.env
PORT=5001
```

### Database Corruption
```bash
cd backend
rm auction.db
npm start  # Will recreate database
```

### Frontend Can't Connect
- Verify backend is running
- Check `http://localhost:5000/api/health`
- Check API_BASE_URL in frontend/src/services/api.js

### Can't Login
- Verify email and password
- Check user exists: `sqlite3 backend/auction.db "SELECT * FROM users;"`
- Check JWT_SECRET in .env

## 📖 Next Steps

1. **Read FEATURES.md** - See all features
2. **Read API.md** - Understand API endpoints
3. **Explore Code** - Look at components and routes
4. **Customize** - Add your own features
5. **Deploy** - Host on servers

## 🎯 Common Tasks

### View Database
```bash
cd backend
sqlite3 auction.db
.tables        # See all tables
.schema users  # See users table structure
SELECT * FROM users;
```

### Clear All Data
```bash
cd backend
rm auction.db
npm start      # Recreate schema
```

### Export Data
```bash
cd backend
sqlite3 auction.db ".dump" > backup.sql
```

### Create Test Data
Use the UI to create test data:
1. Register accounts
2. Add cars via admin panel
3. Start auctions
4. Place bids

## 🚀 Production Next Steps

Before deploying:
1. Change JWT_SECRET to strong random string
2. Use PostgreSQL instead of SQLite
3. Add error logging
4. Implement rate limiting
5. Use HTTPS
6. Add environment-specific configs
7. Set up monitoring and alerts
8. Add input sanitization
9. Implement backup strategy
10. Security audit

## 📞 Getting Help

1. Check troubleshooting section
2. Review API.md for endpoint details
3. Look at FEATURES.md for feature explanations
4. Check error messages in console
5. Verify database state with sqlite3

## ✅ Verification Checklist

- [ ] Backend running on port 5000
- [ ] Frontend running on port 3000
- [ ] Can register account
- [ ] Can login successfully
- [ ] Can see auctions list
- [ ] Can add car (admin)
- [ ] Can start auction (admin)
- [ ] Can place bid (non-admin)
- [ ] Bid history visible in profile
- [ ] Token working correctly

Congratulations! You now have a fully functional car auction application! 🎉
