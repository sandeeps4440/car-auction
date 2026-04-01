import React, { useState, useEffect } from 'react';
import { bidService } from '../services/api';

const UserProfile = ({ user }) => {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUserBids();
  }, []);

  const fetchUserBids = async () => {
    try {
      const response = await bidService.getUserBids();
      setBids(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch bids');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-profile">
      <div className="profile-header">
        <h2>My Profile</h2>
        <div className="profile-info">
          <p><strong>Username:</strong> {user?.username}</p>
          <p><strong>Email:</strong> {user?.email}</p>
        </div>
      </div>

      <div className="user-bids">
        <h3>My Bids</h3>
        {loading ? (
          <p>Loading bids...</p>
        ) : error ? (
          <p className="error">{error}</p>
        ) : bids.length === 0 ? (
          <p>You haven't placed any bids yet.</p>
        ) : (
          <table className="bids-table">
            <thead>
              <tr>
                <th>Car</th>
                <th>Your Bid</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {bids.map((bid) => (
                <tr key={bid.id}>
                  <td>{bid.car_name} ({bid.car_model})</td>
                  <td>${bid.bid_amount}</td>
                  <td>{new Date(bid.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default UserProfile;
