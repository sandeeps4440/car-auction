# Car Auction Web Application

A comprehensive web application for managing car auctions with user registration, bidding functionality, and admin controls.

## Features

✅ **User Management**
- User registration and authentication
- User login with JWT tokens
- User profiles with bid history
- Admin user accounts

✅ **Car Catalog**
- Display available cars for auction
- Car details (name, model, year, description, starting price, image)
- Admin can add new cars

✅ **Auction Management**
- Active auction listing
- Admin can start auctions with time windows
- Admin can cancel auctions
- Admin can end auctions and declare winners

✅ **Bidding System**
- Real-time bid placement
- Bid validation (must exceed current highest bid by minimum amount)
- Auction timer showing remaining time
- Bid history display

✅ **Winner Determination** for 
- Automatic winner selection based on highest bid
- Sold cars removed from active auction list
- Bid history tracking

## Project Structure

```
auction game/
├── backend/                 # Node.js/Express API server
│   ├── controllers/        # Business logic
│   ├── routes/            # API routes
│   ├── middleware/        # Authentication middleware
│   ├── database.js        # SQLite configuration
│   ├── index.js          # Express app entry point
│   ├── package.json      # Backend dependencies
│   └── .env              # Environment variables
│
└── frontend/              # React web application
    ├── src/
    │   ├── components/   # React components
    │   ├── pages/        # Page components
    │   ├── services/     # API service calls
    │   ├── App.js       # Main App component
    │   ├── App.css      # Styling
    │   └── index.js     # React entry point
    ├── public/
    │   └── index.html   # HTML template
    └── package.json     # Frontend dependencies
```

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- SQLite3

## Installation

### 1. Backend Setup

```bash
cd backend
npm install
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

## Configuration

### Backend Environment Variables

Edit `backend/.env`:
```
PORT=5000
JWT_SECRET=your_jwt_secret_key_here_change_in_production
NODE_ENV=development
DATABASE_PATH=./auction.db
```

## Running the Application

### Start Backend Server

```bash
cd backend
npm start
```

The API will be available at `http://localhost:5000`

### Start Frontend Development Server

In a new terminal:

```bash
cd frontend
npm start
```

The application will open at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (requires auth)

### Cars
- `GET /api/cars` - Get all available cars
- `GET /api/cars/:id` - Get specific car
- `POST /api/cars` - Add new car (admin only)

### Auctions
- `GET /api/auctions` - Get all active auctions
- `GET /api/auctions/:id` - Get specific auction
- `POST /api/auctions` - Start auction (admin only)
- `POST /api/auctions/admin/cancel` - Cancel auction (admin only)
- `POST /api/auctions/admin/end` - End auction and declare winner (admin only)

### Bids
- `POST /api/bids` - Place a bid (requires auth)
- `GET /api/bids/auction/:auction_id` - Get bids for an auction
- `GET /api/bids/user/my-bids` - Get user's bids (requires auth)

## Database Schema

### users
- id (INTEGER PRIMARY KEY)
- username (TEXT UNIQUE NOT NULL)
- email (TEXT UNIQUE NOT NULL)
- password (TEXT NOT NULL - hashed)
- is_admin (BOOLEAN DEFAULT 0)
- created_at (DATETIME)

### cars
- id (INTEGER PRIMARY KEY)
- name (TEXT NOT NULL)
- model (TEXT NOT NULL)
- year (INTEGER NOT NULL)
- description (TEXT)
- starting_price (REAL NOT NULL)
- image_url (TEXT)
- created_at (DATETIME)

### auctions
- id (INTEGER PRIMARY KEY)
- car_id (INTEGER FOREIGN KEY)
- status (TEXT: pending/active/completed/cancelled)
- start_time (DATETIME)
- end_time (DATETIME)
- current_highest_bid (REAL)
- highest_bidder_id (INTEGER FOREIGN KEY)
- created_by (INTEGER FOREIGN KEY)
- created_at (DATETIME)

### bids
- id (INTEGER PRIMARY KEY)
- auction_id (INTEGER FOREIGN KEY)
- user_id (INTEGER FOREIGN KEY)
- bid_amount (REAL NOT NULL)
- created_at (DATETIME)

### sold_cars
- id (INTEGER PRIMARY KEY)
- car_id (INTEGER FOREIGN KEY)
- auction_id (INTEGER FOREIGN KEY)
- winner_id (INTEGER FOREIGN KEY)
- final_price (REAL NOT NULL)
- sold_at (DATETIME)

## Usage Guide

### For Regular Users

1. **Register/Login**: Create an account or log in with your credentials
2. **Browse Auctions**: View all active car auctions
3. **View Details**: See car specifications, starting price, and bid history
4. **Place Bids**: Enter your bid amount (must exceed current highest by minimum amount)
5. **Track Bids**: View your bid history in "My Profile"
6. **Monitor Auctions**: Watch auction timers and bid updates

### For Admin Users

1. **Add Cars**: Go to Admin Panel → "Add New Car"
   - Enter car details (name, model, year, description)
   - Set starting price
   - Add image URL
   
2. **Start Auctions**: Go to Admin Panel → "Start Auction"
   - Select car by ID
   - Set auction start and end times
   
3. **Manage Auctions**: 
   - Cancel active auctions if needed
   - End auctions to declare winners
   - Sold cars automatically removed from active list

## Key Features Explained

### Bid Validation
- Minimum bid = max(current_highest_bid + 100, starting_price)
- Ensures competitive bidding

### Auction Status
- **pending**: Auction created but not yet active
- **active**: Auction is currently running
- **completed**: Auction ended, winner determined
- **cancelled**: Auction was cancelled by admin

### Automatic Car Removal
- Once an auction ends with a winner, the car is moved to `sold_cars`
- Car no longer appears in available cars list
- Complete auction history is preserved

### Security Features
- Password hashing with bcryptjs
- JWT authentication for protected routes
- Admin middleware for admin-only operations
- CORS enabled for frontend-backend communication

## Customization

### Styling
- Main styles in `frontend/src/App.css`
- Responsive design (desktop, tablet, mobile)
- Color scheme: Purple (#667eea) and accent colors
- Modify colors and fonts in App.css

### Business Logic
- Minimum bid increment: 100 (modify in bidController.js)
- JWT expiration: 24 hours (modify in authController.js)
- Add new fields to database schema as needed

## Troubleshooting

### Database Issues
If you encounter database errors:
```bash
# Delete existing database and let it recreate
rm backend/auction.db
npm start
```

### Port Already in Use
If port 5000 is already in use:
```bash
# Change PORT in backend/.env to an available port
PORT=5001
```

### Frontend Can't Connect to Backend
- Ensure backend is running on `http://localhost:5000`
- Check CORS is enabled in backend (`src/services/api.js`)
- Verify API_BASE_URL matches backend URL

## Future Enhancements

- [ ] Real-time auction updates using WebSockets
- [ ] Email notifications for bid updates
- [ ] Payment integration
- [ ] User ratings and reviews
- [ ] Auction history and analytics
- [ ] Search and filter functionality
- [ ] Auction categories
- [ ] Image upload instead of URL
- [ ] Mobile app
- [ ] Advanced bidding strategies (sniping protection)

## License

MIT License - Feel free to use for personal or commercial projects

## Support

For issues or questions, please check the troubleshooting section or create an issue in the project repository.
