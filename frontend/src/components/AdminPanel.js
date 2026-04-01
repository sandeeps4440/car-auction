import React, { useState } from 'react';
import { carService, auctionService } from '../services/api';

const AdminPanel = ({ onSuccess }) => {
  const [activeTab, setActiveTab] = useState('addCar');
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
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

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
      onSuccess?.();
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
      onSuccess?.();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to start auction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-panel">
      <h2>Admin Panel</h2>
      
      <div className="admin-tabs">
        <button
          className={`tab ${activeTab === 'addCar' ? 'active' : ''}`}
          onClick={() => setActiveTab('addCar')}
        >
          Add New Car
        </button>
        <button
          className={`tab ${activeTab === 'startAuction' ? 'active' : ''}`}
          onClick={() => setActiveTab('startAuction')}
        >
          Start Auction
        </button>
      </div>

      {success && <p className="success">{success}</p>}
      {error && <p className="error">{error}</p>}

      {activeTab === 'addCar' && (
        <form onSubmit={handleAddCar} className="admin-form">
          <h3>Add New Car</h3>
          <input
            type="text"
            name="name"
            placeholder="Car Name (e.g., Tesla Model 3)"
            value={formData.name}
            onChange={handleCarChange}
            required
          />
          <input
            type="text"
            name="model"
            placeholder="Model"
            value={formData.model}
            onChange={handleCarChange}
            required
          />
          <input
            type="number"
            name="year"
            placeholder="Year"
            value={formData.year}
            onChange={handleCarChange}
            required
          />
          <textarea
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleCarChange}
            rows="4"
          />
          <input
            type="number"
            name="starting_price"
            placeholder="Starting Price"
            value={formData.starting_price}
            onChange={handleCarChange}
            step="100"
            required
          />
          <input
            type="url"
            name="image_url"
            placeholder="Image URL"
            value={formData.image_url}
            onChange={handleCarChange}
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Adding...' : 'Add Car'}
          </button>
        </form>
      )}

      {activeTab === 'startAuction' && (
        <form onSubmit={handleStartAuction} className="admin-form">
          <h3>Start Auction</h3>
          <input
            type="number"
            name="car_id"
            placeholder="Car ID"
            value={auctionData.car_id}
            onChange={handleAuctionChange}
            required
          />
          <label>
            Start Time:
            <input
              type="datetime-local"
              name="start_time"
              value={auctionData.start_time}
              onChange={handleAuctionChange}
              required
            />
          </label>
          <label>
            End Time:
            <input
              type="datetime-local"
              name="end_time"
              value={auctionData.end_time}
              onChange={handleAuctionChange}
              required
            />
          </label>
          <button type="submit" disabled={loading}>
            {loading ? 'Starting...' : 'Start Auction'}
          </button>
        </form>
      )}
    </div>
  );
};

export default AdminPanel;
