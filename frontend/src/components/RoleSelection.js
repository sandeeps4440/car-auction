import React from 'react';

const RoleSelection = ({ onSelectRole }) => {
  return (
    <div className="role-selection-container">
      <div className="role-content">
        <h1>🚗 Car Auction Hub</h1>
        <p className="subtitle">Choose your role to get started</p>
        
        <div className="role-cards">
          <div 
            className="role-card auctioneer"
            onClick={() => onSelectRole('auctioneer')}
          >
            <div className="role-icon">⭐</div>
            <h2>Auctioneer</h2>
            <p>List cars for auction and manage bids</p>
            <ul className="role-features">
              <li>✓ Add and manage cars</li>
              <li>✓ Create auctions</li>
              <li>✓ View all bids</li>
              <li>✓ Declare winners</li>
            </ul>
            <button className="btn-role">Start as Auctioneer</button>
          </div>
          
          <div 
            className="role-card bidder"
            onClick={() => onSelectRole('bidder')}
          >
            <div className="role-icon">👤</div>
            <h2>Bidder</h2>
            <p>Browse auctions and place bids</p>
            <ul className="role-features">
              <li>✓ Browse active auctions</li>
              <li>✓ Place bids on cars</li>
              <li>✓ Track bid history</li>
              <li>✓ View your profile</li>
            </ul>
            <button className="btn-role">Start as Bidder</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;
