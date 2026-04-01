import React, { useState, useEffect } from 'react';
import { auctionService, bidService } from '../services/api';

const AuctionCard = ({ auction, onBid, userIsLoggedIn }) => {
  const [bids, setBids] = useState([]);
  const [bidAmount, setBidAmount] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showBidForm, setShowBidForm] = useState(false);

  useEffect(() => {
    fetchBids();
  }, [auction.id]);

  const fetchBids = async () => {
    try {
      const response = await bidService.getAuctionBids(auction.id);
      setBids(response.data);
    } catch (err) {
      console.error('Failed to fetch bids:', err);
    }
  };

  const handlePlaceBid = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const bid = parseFloat(bidAmount);
      if (isNaN(bid) || bid <= 0) {
        setError('Please enter a valid bid amount');
        setLoading(false);
        return;
      }

      await bidService.placeBid(auction.id, bid);
      setBidAmount('');
      setShowBidForm(false);
      fetchBids();
      onBid?.();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to place bid');
    } finally {
      setLoading(false);
    }
  };

  const timeRemaining = () => {
    const now = new Date();
    const endTime = new Date(auction.end_time);
    const diff = endTime - now;

    if (diff <= 0) return 'Auction ended';

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m remaining`;
  };

  return (
    <div className="auction-card">
      <div className="auction-image">
        {auction.image_url ? (
          <img src={auction.image_url} alt={auction.name} />
        ) : (
          <div className="placeholder-image">No Image</div>
        )}
      </div>
      <div className="auction-details">
        <h3>{auction.name}</h3>
        <p className="car-info">{auction.year} {auction.model}</p>
        <p className="description">{auction.description}</p>
        
        <div className="auction-info">
          <div className="info-item">
            <span>Starting Price:</span>
            <strong>${auction.starting_price.toFixed(2)}</strong>
          </div>
          <div className="info-item">
            <span>Current Highest Bid:</span>
            <strong>${(auction.current_highest_bid || auction.starting_price).toFixed(2)}</strong>
          </div>
          {auction.highest_bidder_name && (
            <div className="info-item">
              <span>Leading Bidder:</span>
              <strong>{auction.highest_bidder_name}</strong>
            </div>
          )}
          <div className="info-item">
            <span>Time Remaining:</span>
            <strong>{timeRemaining()}</strong>
          </div>
        </div>

        {bids.length > 0 && (
          <div className="recent-bids">
            <h4>Recent Bids</h4>
            <div className="bids-list">
              {bids.slice(0, 3).map((bid) => (
                <div key={bid.id} className="bid-item">
                  <span>{bid.username}</span>
                  <span className="bid-amount">${bid.bid_amount}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {userIsLoggedIn ? (
          <>
            {!showBidForm ? (
              <button
                className="btn-bid"
                onClick={() => setShowBidForm(true)}
              >
                Place Bid
              </button>
            ) : (
              <form onSubmit={handlePlaceBid} className="bid-form">
                {error && <p className="error">{error}</p>}
                <input
                  type="number"
                  placeholder={`Minimum bid: $${Math.max((auction.current_highest_bid || 0) + 100, auction.starting_price)}`}
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  step="100"
                  required
                />
                <button type="submit" disabled={loading}>
                  {loading ? 'Placing...' : 'Confirm Bid'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowBidForm(false)}
                  className="btn-cancel"
                >
                  Cancel
                </button>
              </form>
            )}
          </>
        ) : (
          <p className="login-message">Please log in to bid</p>
        )}
      </div>
    </div>
  );
};

export default AuctionCard;
