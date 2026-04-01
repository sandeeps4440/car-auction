# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
Most endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### Register User
**POST** `/auth/register`

Register a new user account.

**Request:**
```json
{
  "username": "johnsmith",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response (201):**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "username": "johnsmith",
    "email": "john@example.com",
    "is_admin": 0
  }
}
```

**Errors:**
- `400`: Missing required fields or username/email already exists

---

### Login User
**POST** `/auth/login`

Authenticate user and receive JWT token.

**Request:**
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "username": "johnsmith",
    "email": "john@example.com",
    "is_admin": 0
  }
}
```

**Errors:**
- `401`: Invalid email or password

---

### Get User Profile
**GET** `/auth/profile`

Get authenticated user's profile information.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "id": 1,
  "username": "johnsmith",
  "email": "john@example.com",
  "is_admin": 0
}
```

**Errors:**
- `401`: No valid token provided
- `404`: User not found

---

## Car Endpoints

### Get All Available Cars
**GET** `/cars`

Get list of all cars available for auction (not currently auctioned or sold).

**Response (200):**
```json
[
  {
    "id": 1,
    "name": "Tesla Model 3",
    "model": "Model 3",
    "year": 2023,
    "description": "Electric sedan with advanced autopilot",
    "starting_price": 35000,
    "image_url": "https://example.com/tesla.jpg",
    "created_at": "2024-01-15T10:30:00Z"
  }
]
```

---

### Get Car by ID
**GET** `/cars/:id`

Get details of a specific car.

**Parameters:**
- `id` (integer): Car ID

**Response (200):**
```json
{
  "id": 1,
  "name": "Tesla Model 3",
  "model": "Model 3",
  "year": 2023,
  "description": "Electric sedan with advanced autopilot",
  "starting_price": 35000,
  "image_url": "https://example.com/tesla.jpg",
  "created_at": "2024-01-15T10:30:00Z"
}
```

**Errors:**
- `404`: Car not found

---

### Add New Car
**POST** `/cars`

Add a new car to the catalog. **Admin only.**

**Headers:**
```
Authorization: Bearer <admin_token>
Content-Type: application/json
```

**Request:**
```json
{
  "name": "BMW M4",
  "model": "M4",
  "year": 2024,
  "description": "High-performance sports car",
  "starting_price": 85000,
  "image_url": "https://example.com/bmw.jpg"
}
```

**Response (201):**
```json
{
  "message": "Car added successfully",
  "car": {
    "id": 2,
    "name": "BMW M4",
    "model": "M4",
    "year": 2024,
    "description": "High-performance sports car",
    "starting_price": 85000,
    "image_url": "https://example.com/bmw.jpg"
  }
}
```

**Errors:**
- `400`: Missing required fields
- `403`: Admin access required
- `500`: Database error

---

## Auction Endpoints

### Get Active Auctions
**GET** `/auctions`

Get all currently active auctions with car details.

**Response (200):**
```json
[
  {
    "id": 1,
    "car_id": 1,
    "status": "active",
    "start_time": "2024-01-20T10:00:00Z",
    "end_time": "2024-01-20T18:00:00Z",
    "current_highest_bid": 40000,
    "highest_bidder_id": 5,
    "created_by": 1,
    "created_at": "2024-01-20T09:00:00Z",
    "name": "Tesla Model 3",
    "model": "Model 3",
    "year": 2023,
    "description": "Electric sedan with advanced autopilot",
    "starting_price": 35000,
    "image_url": "https://example.com/tesla.jpg",
    "highest_bidder_name": "bidder2"
  }
]
```

---

### Get Auction by ID
**GET** `/auctions/:id`

Get details of a specific auction.

**Parameters:**
- `id` (integer): Auction ID

**Response (200):**
```json
{
  "id": 1,
  "car_id": 1,
  "status": "active",
  "start_time": "2024-01-20T10:00:00Z",
  "end_time": "2024-01-20T18:00:00Z",
  "current_highest_bid": 40000,
  "highest_bidder_id": 5,
  "name": "Tesla Model 3",
  "model": "Model 3",
  "description": "Electric sedan with advanced autopilot",
  "starting_price": 35000,
  "image_url": "https://example.com/tesla.jpg",
  "highest_bidder_name": "bidder2"
}
```

**Errors:**
- `404`: Auction not found

---

### Start Auction
**POST** `/auctions`

Create and start a new auction for a car. **Admin only.**

**Headers:**
```
Authorization: Bearer <admin_token>
Content-Type: application/json
```

**Request:**
```json
{
  "car_id": 1,
  "start_time": "2024-01-20T10:00:00Z",
  "end_time": "2024-01-20T18:00:00Z"
}
```

**Response (201):**
```json
{
  "message": "Auction started successfully",
  "auction": {
    "id": 1,
    "car_id": 1,
    "status": "active",
    "start_time": "2024-01-20T10:00:00Z",
    "end_time": "2024-01-20T18:00:00Z",
    "current_highest_bid": 0
  }
}
```

**Errors:**
- `400`: Missing required fields or car already has active auction
- `403`: Admin access required
- `404`: Car not found

---

### Cancel Auction
**POST** `/auctions/admin/cancel`

Cancel an active auction. **Admin only.**

**Headers:**
```
Authorization: Bearer <admin_token>
Content-Type: application/json
```

**Request:**
```json
{
  "auction_id": 1
}
```

**Response (200):**
```json
{
  "message": "Auction cancelled successfully"
}
```

**Errors:**
- `403`: Admin access required
- `404`: Auction not found

---

### End Auction
**POST** `/auctions/admin/end`

End an auction and declare winner. **Admin only.**

**Headers:**
```
Authorization: Bearer <admin_token>
Content-Type: application/json
```

**Request:**
```json
{
  "auction_id": 1
}
```

**Response (200):**
```json
{
  "message": "Auction ended successfully",
  "winner": {
    "bidder_id": 5,
    "bidder_name": "bidder2",
    "winning_bid": 45000
  }
}
```

**Errors:**
- `403`: Admin access required
- `404`: Auction not found
- `500`: Database error

---

## Bid Endpoints

### Place a Bid
**POST** `/bids`

Place a bid on an active auction.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "auction_id": 1,
  "bid_amount": 42000
}
```

**Response (201):**
```json
{
  "message": "Bid placed successfully",
  "bid": {
    "id": 5,
    "auction_id": 1,
    "user_id": 3,
    "bid_amount": 42000
  }
}
```

**Errors:**
- `400`: 
  - Auction not active
  - Bid amount below minimum (current_highest_bid + 100)
  - Bid below starting price
- `401`: No valid token provided
- `404`: Auction not found

**Minimum Bid Calculation:**
```
minimum_bid = max(current_highest_bid + 100, starting_price)
```

---

### Get Auction Bids
**GET** `/bids/auction/:auction_id`

Get all bids for a specific auction, sorted by amount (highest first).

**Parameters:**
- `auction_id` (integer): Auction ID

**Response (200):**
```json
[
  {
    "id": 5,
    "auction_id": 1,
    "user_id": 5,
    "bid_amount": 45000,
    "created_at": "2024-01-20T15:30:00Z",
    "username": "bidder2"
  },
  {
    "id": 4,
    "auction_id": 1,
    "user_id": 3,
    "bid_amount": 42000,
    "created_at": "2024-01-20T15:20:00Z",
    "username": "bidder1"
  }
]
```

---

### Get User Bids
**GET** `/bids/user/my-bids`

Get all bids placed by the authenticated user.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
[
  {
    "id": 4,
    "auction_id": 1,
    "user_id": 3,
    "bid_amount": 42000,
    "created_at": "2024-01-20T15:20:00Z",
    "car_name": "Tesla Model 3",
    "car_model": "Model 3"
  }
]
```

**Errors:**
- `401`: No valid token provided

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "All fields are required"
}
```

### 401 Unauthorized
```json
{
  "error": "No token provided"
}
```

### 403 Forbidden
```json
{
  "error": "Admin access required"
}
```

### 404 Not Found
```json
{
  "error": "Auction not found"
}
```

### 500 Server Error
```json
{
  "error": "Database error"
}
```

---

## Testing with cURL

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"password123"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### Get Auctions
```bash
curl http://localhost:5000/api/auctions
```

### Place Bid
```bash
curl -X POST http://localhost:5000/api/bids \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"auction_id":1,"bid_amount":50000}'
```

---

## Rate Limiting

Currently not implemented. Consider adding in production.

## CORS

CORS is enabled for frontend requests. In production, configure specific origins in `backend/index.js`.

## Security Notes

- Always use HTTPS in production
- Change JWT_SECRET to a strong random string
- Store sensitive data securely
- Validate all user inputs on backend
- Consider rate limiting for login attempts
