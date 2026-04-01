import React, { useState, useEffect } from 'react';
import { auctionService, bidService } from '../services/api';
import AuctionCard from '../components/AuctionCard';
import '../styles/BidderDashboard.css';

const BidderDashboard = ({ refresh, user }) => {
  const [auctions, setAuctions] = useState([]);
  const [userBids, setUserBids] = useState([]);
  const [wonCars, setWonCars] = useState([]);
  const [activeTab, setActiveTab] = useState('browse');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAuctions();
    fetchUserBids();
    fetchWonCars();
  }, [refresh]);

  const fetchAuctions = async () => {
    try {
      const response = await auctionService.getActiveAuctions();
      setAuctions(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch auctions');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserBids = async () => {
    try {
      const response = await bidService.getUserBids();
      setUserBids(response.data);
    } catch (err) {
      console.error('Failed to fetch user bids:', err);
    }
  };

  const fetchWonCars = async () => {
    try {
      const response = await auctionService.getUserWonCars();
      setWonCars(response.data);
    } catch (err) {
      console.error('Failed to fetch won cars:', err);
    }
  };

  const handleBidSuccess = () => {
    fetchAuctions();
    fetchUserBids();
  };

  return (
    <div className="bidder-dashboard">
      <div className="dashboard-header">
        <h1>🏎️ Car Auctions</h1>
        <p className="welcome-text">Welcome, <strong>{user?.username}</strong>! Place your bids and win!</p>
      </div>

      <div className="tabs-container">
        <div className="tabs">
          <button
            className={`tab-btn ${activeTab === 'browse' ? 'active' : ''}`}
            onClick={() => setActiveTab('browse')}
          >
            📋 Browse Auctions
          </button>
          <button
            className={`tab-btn ${activeTab === 'mybids' ? 'active' : ''}`}
            onClick={() => setActiveTab('mybids')}
          >
            💰 My Bids ({userBids.length})
          </button>
          <button
            className={`tab-btn ${activeTab === 'woncars' ? 'active' : ''}`}
            onClick={() => setActiveTab('woncars')}
          >
            🏆 Won Cars ({wonCars.length})
          </button>
        </div>
      </div>

      <div className="dashboard-content">
        {/* Browse Auctions Tab */}
        {activeTab === 'browse' && (
          <section className="auctions-section">
            {error && <div className="alert alert-error">{error}</div>}
            
            {loading ? (
              <p className="text-center">Loading auctions...</p>
            ) : auctions.length === 0 ? (
              <div className="empty-state">
                <p>No active auctions at the moment</p>
                <small>Check back soon for new listings!</small>
              </div>
            ) : (
              <>
                <div className="auctions-count">
                  <p>Showing <strong>{auctions.length}</strong> active auction{auctions.length !== 1 ? 's' : ''}</p>
                </div>
                <div className="auctions-grid">
                  {auctions.map((auction) => (
                    <AuctionCard
                      key={auction.id}
                      auction={auction}
                      onBid={handleBidSuccess}
                      userIsLoggedIn={true}
                    />
                  ))}
                </div>
              </>
            )}
          </section>
        )}

        {/* My Bids Tab */}
        {activeTab === 'mybids' && (
          <section className="mybids-section">
            {userBids.length === 0 ? (
              <div className="empty-state">
                <p>You haven't placed any bids yet</p>
                <p>Go to "Browse Auctions" to start bidding!</p>
              </div>
            ) : (
              <div className="bids-table">
                <table>
                  <thead>
                    <tr>
                      <th>Auction ID</th>
                      <th>Car</th>
                      <th>Your Bid</th>
                      <th>Current Highest</th>
                      <th>Status</th>
                      <th>Bid Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {userBids.map((bid, index) => (
                      <tr key={index}>
                        <td>#{bid.auction_id}</td>
                        <td>{bid.car_name || 'N/A'}</td>
                        <td className="bid-amount">${bid.bid_amount.toFixed(2)}</td>
                        <td className="highest-bid">${bid.current_highest_bid?.toFixed(2) || 'N/A'}</td>
                        <td>
                          <span className={`status-badge ${bid.is_highest ? 'winning' : 'outbid'}`}>
                            {bid.is_highest ? '🏆 Winning' : '⚠️ Outbid'}
                          </span>
                        </td>
                        <td>{new Date(bid.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* Won Cars Tab */}
        {activeTab === 'woncars' && (
          <section className="woncars-section">
            {wonCars.length === 0 ? (
              <div className="empty-state">
                <p>You haven't won any auctions yet</p>
                <p>Go to "Browse Auctions" to start bidding and win!</p>
              </div>
            ) : (
              <div className="woncars-grid">
                {wonCars.map((car, index) => (
                  <div key={index} className="won-car-card">
                    <div className="won-car-image">
                      <img src={car.image_url || 'https://via.placeholder.com/300x200?text=Car'} alt={car.name} />
                      <div className="success-badge">✅ Successfully Purchased</div>
                    </div>
                    <div className="won-car-details">
                      <h3>{car.year} {car.name} {car.model}</h3>
                      <p className="car-description">{car.description}</p>
                      <div className="car-info">
                        <div className="info-row">
                          <span className="info-label">Auction ID:</span>
                          <span className="info-value">#{car.auction_id}</span>
                        </div>
                        <div className="info-row">
                          <span className="info-label">Starting Price:</span>
                          <span className="info-value">${car.starting_price.toFixed(2)}</span>
                        </div>
                        <div className="info-row">
                          <span className="info-label">Your Winning Bid:</span>
                          <span className="info-value won-price">${car.final_price.toFixed(2)}</span>
                        </div>
                        <div className="info-row">
                          <span className="info-label">Purchased On:</span>
                          <span className="info-value">{new Date(car.sold_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};

export default BidderDashboard;
