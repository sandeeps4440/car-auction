import React, { useState, useEffect } from 'react';
import AuthForm from './components/AuthForm';
import RoleSelection from './components/RoleSelection';
import AdminPage from './pages/AdminPage';
import BidderDashboard from './pages/BidderDashboard';
import UserProfile from './components/UserProfile';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('auctions');
  const [refresh, setRefresh] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleAuthSuccess = () => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUser(userData);
      setUserRole(null); // Reset role after successful auth
      // Set appropriate default page based on user role
      if (userData.is_admin) {
        setCurrentPage('dashboard');
      } else {
        setCurrentPage('bidder');
      }
      setIsLogin(true);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setUserRole(null);
    setCurrentPage('auctions');
    setIsLogin(true);
  };

  const handleRefresh = () => {
    setRefresh(!refresh);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-container">
          <h1 className="app-title">🚗 Car Auction Hub</h1>
          <nav className="navbar">
            {user?.is_admin ? (
              <>
                <button
                  className={`nav-item ${currentPage === 'dashboard' ? 'active' : ''}`}
                  onClick={() => setCurrentPage('dashboard')}
                >
                  📊 Dashboard
                </button>
              </>
            ) : (
              <>
                <button
                  className={`nav-item ${currentPage === 'bidder' ? 'active' : ''}`}
                  onClick={() => setCurrentPage('bidder')}
                >
                  🏎️ Auctions
                </button>
                {user && (
                  <button
                    className={`nav-item ${currentPage === 'profile' ? 'active' : ''}`}
                    onClick={() => setCurrentPage('profile')}
                  >
                    👤 My Profile
                  </button>
                )}
              </>
            )}
          </nav>
          <div className="header-right">
            {user ? (
              <div className="user-info">
                <span className="role-badge">{user.is_admin ? '⭐ Auctioneer' : '👤 Bidder'}</span>
                <span>Welcome, <strong>{user.username}</strong></span>
                <button onClick={handleLogout} className="btn-logout">
                  Logout
                </button>
              </div>
            ) : (
              <div></div>
            )}
          </div>
        </div>
      </header>

      <main className="app-content">
        {!user ? (
          <>
            {!userRole ? (
              <RoleSelection onSelectRole={(role) => {
                setUserRole(role);
                setIsLogin(true);
              }} />
            ) : (
              <div className="auth-container">
                <AuthForm
                  isLogin={isLogin}
                  onSuccess={handleAuthSuccess}
                  onToggle={() => {
                    setIsLogin(!isLogin);
                  }}
                  userRole={userRole}
                />
                <button 
                  onClick={() => {
                    setUserRole(null);
                    setIsLogin(true);
                  }} 
                  className="link-button back-button"
                >
                  ← Back to Role Selection
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            {/* Auctioneer/Admin Interface */}
            {user?.is_admin && currentPage === 'dashboard' && (
              <AdminPage onSuccess={handleRefresh} />
            )}

            {/* Bidder Interface */}
            {!user?.is_admin && currentPage === 'bidder' && (
              <BidderDashboard user={user} refresh={refresh} />
            )}

            {/* User Profile */}
            {currentPage === 'profile' && (
              <UserProfile user={user} />
            )}
          </>
        )}
      </main>

      <footer className="app-footer">
        <p>&copy; 2024 Car Auction Hub. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
