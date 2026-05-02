import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, User, LogOut, LayoutDashboard, ChevronDown, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import './Navbar.css';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
    setMenuOpen(false);
    setDropOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">🛵</span>
          <span className="logo-text">QuickBite</span>
        </Link>

        {/* Desktop nav links */}
        <div className="navbar-links">
          <Link to="/restaurants" className={`nav-link ${location.pathname === '/restaurants' ? 'active' : ''}`}>
            Restaurants
          </Link>
          {isAuthenticated && (
            <Link to="/orders" className={`nav-link ${location.pathname === '/orders' ? 'active' : ''}`}>
              My Orders
            </Link>
          )}
        </div>

        {/* Right side */}
        <div className="navbar-right">
          {isAuthenticated ? (
            <>
              {user?.role === 'CUSTOMER' && (
                <Link to="/cart" className="cart-btn">
                  <ShoppingCart size={20} />
                  {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
                </Link>
              )}

              <div className="user-menu" onClick={() => setDropOpen(!dropOpen)}>
                <div className="user-avatar">
                  {user?.name?.[0]?.toUpperCase() || 'U'}
                </div>
                <span className="user-name">{user?.name?.split(' ')[0]}</span>
                <ChevronDown size={14} />

                {dropOpen && (
                  <div className="dropdown" onClick={e => e.stopPropagation()}>
                    <div className="dropdown-header">
                      <p className="dropdown-name">{user?.name}</p>
                      <p className="dropdown-email">{user?.email}</p>
                      <span className="dropdown-role">{user?.role}</span>
                    </div>
                    <div className="dropdown-divider" />
                    {user?.role === 'ADMIN' && (
                      <Link to="/admin" className="dropdown-item" onClick={() => setDropOpen(false)}>
                        <LayoutDashboard size={15} /> Admin Dashboard
                      </Link>
                    )}
                    <button className="dropdown-item danger" onClick={handleLogout}>
                      <LogOut size={15} /> Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
              <Link to="/signup" className="btn btn-primary btn-sm">Sign Up</Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="mobile-menu">
          <Link to="/restaurants" className="mobile-link" onClick={() => setMenuOpen(false)}>Restaurants</Link>
          {isAuthenticated && (
            <>
              <Link to="/orders" className="mobile-link" onClick={() => setMenuOpen(false)}>My Orders</Link>
              {user?.role === 'CUSTOMER' && (
                <Link to="/cart" className="mobile-link" onClick={() => setMenuOpen(false)}>
                  Cart {itemCount > 0 && `(${itemCount})`}
                </Link>
              )}
              {user?.role === 'ADMIN' && (
                <Link to="/admin" className="mobile-link" onClick={() => setMenuOpen(false)}>Dashboard</Link>
              )}
              <button className="mobile-link mobile-logout" onClick={handleLogout}>Logout</button>
            </>
          )}
          {!isAuthenticated && (
            <>
              <Link to="/login" className="mobile-link" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/signup" className="mobile-link" onClick={() => setMenuOpen(false)}>Sign Up</Link>
            </>
          )}
        </div>
      )}

      {/* Backdrop */}
      {dropOpen && <div className="backdrop" onClick={() => setDropOpen(false)} />}
    </nav>
  );
}
