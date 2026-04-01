import React, { useState, useEffect } from 'react';
import { auctionService } from '../services/api';
import AuctionCard from './AuctionCard';

const AuctionsList = ({ refresh, userIsLoggedIn }) => {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAuctions();
  }, [refresh]);

  const fetchAuctions = async () => {
    setLoading(true);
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

  if (loading) return <p className="loading">Loading auctions...</p>;
  if (error) return <p className="error">{error}</p>;
  if (auctions.length === 0) return <p className="no-data">No active auctions at the moment</p>;

  return (
    <div className="auctions-list">
      <h2>Active Auctions</h2>
      <div className="auctions-grid">
        {auctions.map((auction) => (
          <AuctionCard
            key={auction.id}
            auction={auction}
            onBid={fetchAuctions}
            userIsLoggedIn={userIsLoggedIn}
          />
        ))}
      </div>
    </div>
  );
};

export default AuctionsList;
