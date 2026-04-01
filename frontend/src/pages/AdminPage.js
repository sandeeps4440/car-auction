import React, { useState, useEffect } from 'react';
import { carService, auctionService, bidService, autoBidderService } from '../services/api';
import '../styles/AdminPage.css';

const AdminPage = ({ onSuccess }) => {
  const [activeTab, setActiveTab] = useState('addCar');
  const [cars, setCars] = useState([]);
  const [activeAuctions, setActiveAuctions] = useState([]);
  const [completedAuctions, setCompletedAuctions] = useState([]);
  const [selectedAuctionBids, setSelectedAuctionBids] = useState(null);
  const [selectedAuctionId, setSelectedAuctionId] = useState(null);
  const [autoBidders, setAutoBidders] = useState([]);
  const [isContinuousBidding, setIsContinuousBidding] = useState(false);
  const [loadingCars, setLoadingCars] = useState(false);
  const [loadingAuctions, setLoadingAuctions] = useState(false);
  const [loadingBids, setLoadingBids] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Auto-bidder form states
  const [autoBidderConfig, setAutoBidderConfig] = useState({
    bidderCount: 5,
    maxBidsPerAuction: 3,
    bidIncrement: 200,
    intervalSeconds: 10
  });

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    model: '',
    year: new Date().getFullYear(),
    description: '',
    starting_price: '',
    image_url: ''
  });

  const [auctionData, setAuctionData] = useState({
    car_id: '',
    start_time: '',
    end_time: ''
  });

  // Load cars and auctions on mount
  useEffect(() => {
    fetchCars();
    fetchActiveAuctions();
    fetchCompletedAuctions();
    fetchAutoBidders();
  }, []);

  // Poll for bid updates every 3 seconds
  useEffect(() => {
    if (selectedAuctionId) {
      const interval = setInterval(() => {
        fetchBidsForAuction(selectedAuctionId);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [selectedAuctionId]);

  const fetchCars = async () => {
    setLoadingCars(true);
    try {
      const res = await carService.getAllCars();
      setCars(res.data);
    } catch (err) {
      setError('Failed to load cars');
    } finally {
      setLoadingCars(false);
    }
  };

  const fetchActiveAuctions = async () => {
    setLoadingAuctions(true);
    try {
      const res = await auctionService.getActiveAuctions();
      setActiveAuctions(res.data);
    } catch (err) {
      setError('Failed to load auctions');
    } finally {
      setLoadingAuctions(false);
    }
  };

  const fetchCompletedAuctions = async () => {
    try {
      const res = await auctionService.getCompletedAuctions();
      setCompletedAuctions(res.data);
    } catch (err) {
      console.error('Failed to load completed auctions');
    }
  };

  const fetchBidsForAuction = async (auctionId) => {
    setLoadingBids(true);
    try {
      const res = await bidService.getAuctionBids(auctionId);
      setSelectedAuctionBids(res.data);
    } catch (err) {
      console.error('Failed to load bids');
    } finally {
      setLoadingBids(false);
    }
  };

  const fetchAutoBidders = async () => {
    try {
      const res = await autoBidderService.getAutoBidders();
      setAutoBidders(res.data);
    } catch (err) {
      console.error('Failed to load auto bidders');
    }
  };

  const handleCreateTestBidders = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await autoBidderService.createTestBidders(autoBidderConfig.bidderCount);
      setSuccess(`${res.data.bidders?.length || autoBidderConfig.bidderCount} test bidders created!`);
      fetchAutoBidders();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create test bidders');
    } finally {
      setLoading(false);
    }
  };

  const handleAutoBidOnce = async () => {
    setError('');
    setLoading(true);

    try {
      const res = await autoBidderService.autoBidOnce(
        autoBidderConfig.maxBidsPerAuction,
        autoBidderConfig.bidIncrement
      );
      setSuccess(`Auto-bidding completed! ${res.data.totalBidsPlaced} bids placed.`);
      fetchActiveAuctions();
      fetchCompletedAuctions();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to auto-bid');
    } finally {
      setLoading(false);
    }
  };

  const handleStartContinuousBidding = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await autoBidderService.startContinuousBidding(
        autoBidderConfig.intervalSeconds,
        autoBidderConfig.maxBidsPerAuction,
        autoBidderConfig.bidIncrement
      );
      setSuccess('Continuous auto-bidding started!');
      setIsContinuousBidding(true);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to start continuous bidding');
    } finally {
      setLoading(false);
    }
  };

  const handleStopContinuousBidding = async () => {
    setError('');
    setLoading(true);

    try {
      await autoBidderService.stopContinuousBidding();
      setSuccess('Continuous auto-bidding stopped!');
      setIsContinuousBidding(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to stop continuous bidding');
    } finally {
      setLoading(false);
    }
  };

  const handleAutoBidderConfigChange = (e) => {
    setAutoBidderConfig({
      ...autoBidderConfig,
      [e.target.name]: e.target.name === 'bidderCount' ? parseInt(e.target.value) : parseInt(e.target.value)
    });
  };

  const handleCarChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAuctionChange = (e) => {
    setAuctionData({
      ...auctionData,
      [e.target.name]: e.target.value
    });
  };

  const handleAddCar = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await carService.addCar({
        ...formData,
        year: parseInt(formData.year),
        starting_price: parseFloat(formData.starting_price)
      });

      setSuccess('Car added successfully!');
      setFormData({
        name: '',
        model: '',
        year: new Date().getFullYear(),
        description: '',
        starting_price: '',
        image_url: ''
      });
      fetchCars();
      onSuccess?.();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add car');
    } finally {
      setLoading(false);
    }
  };

  const handleStartAuction = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await auctionService.startAuction({
        car_id: parseInt(auctionData.car_id),
        start_time: auctionData.start_time,
        end_time: auctionData.end_time
      });

      setSuccess('Auction started successfully!');
      setAuctionData({
        car_id: '',
        start_time: '',
        end_time: ''
      });
      fetchActiveAuctions();
      onSuccess?.();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to start auction');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelAuction = async (auctionId) => {
    if (!window.confirm('Are you sure you want to cancel this auction?')) return;

    setError('');
    setLoading(true);

    try {
      await auctionService.cancelAuction(auctionId);
      setSuccess('Auction cancelled successfully!');
      fetchActiveAuctions();
      onSuccess?.();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to cancel auction');
    } finally {
      setLoading(false);
    }
  };

  const handleEndAuction = async (auctionId) => {
    if (!window.confirm('Are you sure you want to end this auction? This will declare a winner.')) return;

    setError('');
    setLoading(true);

    try {
      await auctionService.endAuction(auctionId);
      setSuccess('Auction ended successfully!');
      fetchActiveAuctions();
      fetchCompletedAuctions();
      setSelectedAuctionId(null);
      onSuccess?.();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to end auction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-container">
        <h1>Admin Dashboard</h1>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="admin-tabs-container">
          <div className="admin-tabs">
            <button
              className={`tab-btn ${activeTab === 'addCar' ? 'active' : ''}`}
              onClick={() => setActiveTab('addCar')}
            >
              ➕ Add New Car
            </button>
            <button
              className={`tab-btn ${activeTab === 'cars' ? 'active' : ''}`}
              onClick={() => setActiveTab('cars')}
            >
              🚗 View All Cars
            </button>
            <button
              className={`tab-btn ${activeTab === 'startAuction' ? 'active' : ''}`}
              onClick={() => setActiveTab('startAuction')}
            >
              🎯 Start Auction
            </button>
            <button
              className={`tab-btn ${activeTab === 'auctions' ? 'active' : ''}`}
              onClick={() => setActiveTab('auctions')}
            >
              📋 Manage Auctions
            </button>
            <button
              className={`tab-btn ${activeTab === 'completed' ? 'active' : ''}`}
              onClick={() => setActiveTab('completed')}
            >
              ✅ Completed Auctions
            </button>
            <button
              className={`tab-btn ${activeTab === 'autoBidders' ? 'active' : ''}`}
              onClick={() => setActiveTab('autoBidders')}
            >
              🤖 Auto Bidders
            </button>
          </div>
        </div>

        <div className="admin-content">
          {/* Add New Car Tab */}
          {activeTab === 'addCar' && (
            <section className="admin-section">
              <h2>Add New Car</h2>
              <form onSubmit={handleAddCar} className="admin-form">
                <div className="form-group">
                  <label htmlFor="name">Car Name *</label>
                  <input
                    id="name"
                    type="text"
                    name="name"
                    placeholder="e.g., Tesla Model 3"
                    value={formData.name}
                    onChange={handleCarChange}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="model">Model *</label>
                    <input
                      id="model"
                      type="text"
                      name="model"
                      placeholder="e.g., M3"
                      value={formData.model}
                      onChange={handleCarChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="year">Year *</label>
                    <input
                      id="year"
                      type="number"
                      name="year"
                      placeholder="e.g., 2024"
                      value={formData.year}
                      onChange={handleCarChange}
                      min="1900"
                      max={new Date().getFullYear()}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="description">Description</label>
                  <textarea
                    id="description"
                    name="description"
                    placeholder="Describe the car condition, features, etc."
                    value={formData.description}
                    onChange={handleCarChange}
                    rows="4"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="starting_price">Starting Price *</label>
                    <input
                      id="starting_price"
                      type="number"
                      name="starting_price"
                      placeholder="e.g., 15000"
                      value={formData.starting_price}
                      onChange={handleCarChange}
                      step="100"
                      min="0"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="image_url">Image URL</label>
                    <input
                      id="image_url"
                      type="url"
                      name="image_url"
                      placeholder="https://example.com/car.jpg"
                      value={formData.image_url}
                      onChange={handleCarChange}
                    />
                  </div>
                </div>

                <button type="submit" disabled={loading} className="btn-primary">
                  {loading ? 'Adding Car...' : 'Add Car'}
                </button>
              </form>
            </section>
          )}

          {/* View All Cars Tab */}
          {activeTab === 'cars' && (
            <section className="admin-section">
              <h2>All Cars in Inventory</h2>
              {loadingCars ? (
                <p className="text-center">Loading cars...</p>
              ) : cars.length === 0 ? (
                <p className="text-center">No cars in inventory yet.</p>
              ) : (
                <div className="cars-grid">
                  {cars.map((car) => (
                    <div key={car.id} className="car-card">
                      {car.image_url && (
                        <img src={car.image_url} alt={car.name} className="car-image" />
                      )}
                      <div className="car-details">
                        <h3>{car.name}</h3>
                        <p><strong>Model:</strong> {car.model}</p>
                        <p><strong>Year:</strong> {car.year}</p>
                        <p><strong>Starting Price:</strong> ${car.starting_price.toFixed(2)}</p>
                        {car.description && <p className="car-description">{car.description}</p>}
                        <p className="car-id">ID: {car.id}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Start Auction Tab */}
          {activeTab === 'startAuction' && (
            <section className="admin-section">
              <h2>Start New Auction</h2>
              <form onSubmit={handleStartAuction} className="admin-form">
                <div className="form-group">
                  <label htmlFor="car_id">Select Car ID *</label>
                  <input
                    id="car_id"
                    type="number"
                    name="car_id"
                    placeholder="Enter car ID"
                    value={auctionData.car_id}
                    onChange={handleAuctionChange}
                    min="1"
                    required
                  />
                  {cars.length > 0 && (
                    <small className="form-hint">Available car IDs: {cars.map(c => c.id).join(', ')}</small>
                  )}
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="start_time">Start Time *</label>
                    <input
                      id="start_time"
                      type="datetime-local"
                      name="start_time"
                      value={auctionData.start_time}
                      onChange={handleAuctionChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="end_time">End Time *</label>
                    <input
                      id="end_time"
                      type="datetime-local"
                      name="end_time"
                      value={auctionData.end_time}
                      onChange={handleAuctionChange}
                      required
                    />
                  </div>
                </div>

                <button type="submit" disabled={loading} className="btn-primary">
                  {loading ? 'Starting Auction...' : 'Start Auction'}
                </button>
              </form>
            </section>
          )}

          {/* Manage Auctions Tab */}
          {activeTab === 'auctions' && (
            <section className="admin-section">
              <h2>Active Auctions with Live Bid History</h2>
              {loadingAuctions ? (
                <p className="text-center">Loading auctions...</p>
              ) : activeAuctions.length === 0 ? (
                <p className="text-center">No active auctions.</p>
              ) : (
                <div className="auctions-with-bids">
                  <div className="auctions-list">
                    <h3>Auctions</h3>
                    <table>
                      <thead>
                        <tr>
                          <th>Car Name</th>
                          <th>Current Bid</th>
                          <th>Highest Bidder</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeAuctions.map((auction) => (
                          <tr 
                            key={auction.id}
                            className={selectedAuctionId === auction.id ? 'selected' : ''}
                            onClick={() => {
                              setSelectedAuctionId(auction.id);
                              fetchBidsForAuction(auction.id);
                            }}
                          >
                            <td>{auction.name || `Car #${auction.car_id}`}</td>
                            <td>${(auction.current_highest_bid || auction.starting_price).toFixed(2)}</td>
                            <td>{auction.highest_bidder_name || 'No bids'}</td>
                            <td className="action-buttons">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEndAuction(auction.id);
                                }}
                                className="btn-success"
                                disabled={loading}
                              >
                                End
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {selectedAuctionId && (
                    <div className="bids-history">
                      <h3>Bid History</h3>
                      {loadingBids ? (
                        <p className="text-center">Loading bids...</p>
                      ) : !selectedAuctionBids || selectedAuctionBids.length === 0 ? (
                        <p className="text-center">No bids placed yet.</p>
                      ) : (
                        <table>
                          <thead>
                            <tr>
                              <th>Bidder</th>
                              <th>Bid Amount</th>
                              <th>Time</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedAuctionBids.map((bid, index) => (
                              <tr key={bid.id} className={index === 0 ? 'winning-bid' : ''}>
                                <td><strong>{bid.username}</strong></td>
                                <td>${bid.bid_amount.toFixed(2)}</td>
                                <td>{new Date(bid.created_at).toLocaleString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* Completed Auctions Tab */}
          {activeTab === 'completed' && (
            <section className="admin-section">
              <h2>Completed Auctions</h2>
              {completedAuctions.length === 0 ? (
                <p className="text-center">No completed auctions yet.</p>
              ) : (
                <div className="completed-auctions">
                  {completedAuctions.map((auction) => (
                    <div key={auction.id} className="auction-result-card">
                      <div className="result-header">
                        <h3>{auction.name || `Car #${auction.car_id}`}</h3>
                        <span className={`status-badge ${auction.highest_bidder_name ? 'sold' : 'unsold'}`}>
                          {auction.highest_bidder_name ? 'SOLD' : 'NO BIDS'}
                        </span>
                      </div>
                      <div className="result-details">
                        <p><strong>Starting Price:</strong> ${auction.starting_price.toFixed(2)}</p>
                        {auction.highest_bidder_name ? (
                          <>
                            <p><strong>Winner:</strong> {auction.highest_bidder_name}</p>
                            <p><strong>Final Price:</strong> ${auction.final_price.toFixed(2)}</p>
                            <p className="profit">Sale Amount: ${auction.final_price.toFixed(2)}</p>
                          </>
                        ) : (
                          <p className="no-winner">No bids were placed on this auction.</p>
                        )}
                        <p><strong>Ended:</strong> {new Date(auction.end_time).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Auto Bidders Tab */}
          {activeTab === 'autoBidders' && (
            <section className="admin-section">
              <h2>🤖 Automated Bidders Management</h2>
              
              <div className="autobidders-container">
                {/* Create Test Bidders */}
                <div className="autobidders-card">
                  <h3>Step 1: Create Test Bidders</h3>
                  <p>Generate automated bidder accounts for testing</p>
                  <form onSubmit={handleCreateTestBidders} className="admin-form">
                    <div className="form-group">
                      <label htmlFor="bidderCount">Number of Bidders</label>
                      <input
                        id="bidderCount"
                        type="number"
                        name="bidderCount"
                        value={autoBidderConfig.bidderCount}
                        onChange={handleAutoBidderConfigChange}
                        min="1"
                        max="20"
                      />
                    </div>
                    <button type="submit" disabled={loading} className="btn-primary">
                      {loading ? 'Creating...' : 'Create Test Bidders'}
                    </button>
                  </form>
                </div>

                {/* Auto Bid Configuration */}
                <div className="autobidders-card">
                  <h3>Step 2: Configure Auto-Bidding</h3>
                  <p>Set bidding parameters</p>
                  <form className="admin-form">
                    <div className="form-group">
                      <label htmlFor="maxBidsPerAuction">Max Bids Per Auction</label>
                      <input
                        id="maxBidsPerAuction"
                        type="number"
                        name="maxBidsPerAuction"
                        value={autoBidderConfig.maxBidsPerAuction}
                        onChange={handleAutoBidderConfigChange}
                        min="1"
                        max="10"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="bidIncrement">Bid Increment ($)</label>
                      <input
                        id="bidIncrement"
                        type="number"
                        name="bidIncrement"
                        value={autoBidderConfig.bidIncrement}
                        onChange={handleAutoBidderConfigChange}
                        step="100"
                        min="100"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="intervalSeconds">Interval Seconds (for continuous)</label>
                      <input
                        id="intervalSeconds"
                        type="number"
                        name="intervalSeconds"
                        value={autoBidderConfig.intervalSeconds}
                        onChange={handleAutoBidderConfigChange}
                        min="5"
                        max="60"
                      />
                    </div>
                  </form>
                </div>

                {/* Auto Bid Control */}
                <div className="autobidders-card">
                  <h3>Step 3: Start Auto-Bidding</h3>
                  <p>Automatically place bids on active auctions</p>
                  <div className="autobid-buttons">
                    <button 
                      onClick={handleAutoBidOnce}
                      disabled={loading || autoBidders.length === 0}
                      className="btn-primary"
                    >
                      {loading ? 'Bidding...' : '🎯 Auto-Bid Once'}
                    </button>
                    
                    {!isContinuousBidding ? (
                      <button 
                        onClick={handleStartContinuousBidding}
                        disabled={loading || autoBidders.length === 0}
                        className="btn-success"
                      >
                        {loading ? 'Starting...' : '▶️ Start Continuous'}
                      </button>
                    ) : (
                      <button 
                        onClick={handleStopContinuousBidding}
                        disabled={loading}
                        className="btn-danger"
                      >
                        {loading ? 'Stopping...' : '⏹️ Stop Continuous'}
                      </button>
                    )}
                  </div>
                  <p className="status-text">
                    {isContinuousBidding ? '🟢 Continuous bidding is ACTIVE' : '⚫ Continuous bidding is INACTIVE'}
                  </p>
                </div>

                {/* Active Bidders List */}
                <div className="autobidders-card full-width">
                  <h3>Active Test Bidders ({autoBidders.length})</h3>
                  {autoBidders.length === 0 ? (
                    <p className="text-center">No test bidders created yet. Create them in Step 1.</p>
                  ) : (
                    <div className="bidders-list">
                      {autoBidders.map((bidder) => (
                        <div key={bidder.id} className="bidder-item">
                          <span className="bidder-name">{bidder.username}</span>
                          <span className="bidder-email">{bidder.email}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
