import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth Services
export const authService = {
  register: (username, email, password, is_admin = false) =>
    api.post('/auth/register', { username, email, password, is_admin }),
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
  getProfile: () =>
    api.get('/auth/profile')
};

// Car Services
export const carService = {
  getAllCars: () =>
    api.get('/cars'),
  getCarById: (id) =>
    api.get(`/cars/${id}`),
  addCar: (carData) =>
    api.post('/cars', carData)
};

// Auction Services
export const auctionService = {
  getActiveAuctions: () =>
    api.get('/auctions'),
  getCompletedAuctions: () =>
    api.get('/auctions/completed'),
  getAuctionById: (id) =>
    api.get(`/auctions/${id}`),
  getUserWonCars: () =>
    api.get('/auctions/won/user'),
  startAuction: (auctionData) =>
    api.post('/auctions', auctionData),
  cancelAuction: (auctionId) =>
    api.post('/auctions/admin/cancel', { auction_id: auctionId }),
  endAuction: (auctionId) =>
    api.post('/auctions/admin/end', { auction_id: auctionId })
};

// Bid Services
export const bidService = {
  placeBid: (auctionId, bidAmount) =>
    api.post('/bids', { auction_id: auctionId, bid_amount: bidAmount }),
  getAuctionBids: (auctionId) =>
    api.get(`/bids/auction/${auctionId}`),
  getUserBids: () =>
    api.get('/bids/user/my-bids')
};

// Auto Bidder Services
export const autoBidderService = {
  createTestBidders: (count = 5) =>
    api.post('/auto-bidder/create-bidders', { count }),
  autoBidOnce: (maxBidsPerAuction = 3, bidIncrement = 200) =>
    api.post('/auto-bidder/bid-once', { maxBidsPerAuction, bidIncrement }),
  startContinuousBidding: (intervalSeconds = 10, maxBidsPerAuction = 3, bidIncrement = 200) =>
    api.post('/auto-bidder/start-continuous', { intervalSeconds, maxBidsPerAuction, bidIncrement }),
  stopContinuousBidding: () =>
    api.post('/auto-bidder/stop-continuous'),
  getAutoBidders: () =>
    api.get('/auto-bidder/list')
};

export default api;
