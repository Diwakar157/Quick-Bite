import React, { useEffect, useState } from 'react';
import { Users, Store, ShoppingBag, TrendingUp, RefreshCw } from 'lucide-react';
import api from '../api';
import './AdminDashboard.css';

const STATUS_COLORS = {
  DELIVERED:        '#0F8A65', PAID: '#2D89EF',
  OUT_FOR_DELIVERY: '#FF5200', PREPARING: '#8E44AD',
  ACCEPTED:         '#1ABC9C', PAYMENT_PENDING: '#E67E22',
  CANCELLED:        '#D93025', CREATED: '#7F8C8D', REFUNDED: '#95A5A6',
};

export default function AdminDashboard() {
  const [stats, setStats]   = useState(null);
  const [orders, setOrders] = useState([]);
  const [users, setUsers]   = useState([]);
  const [rests, setRests]   = useState([]);
  const [tab, setTab]       = useState('overview');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [sRes, oRes, uRes, rRes] = await Promise.all([
        api.get('/api/admin/dashboard'),
        api.get('/api/admin/orders'),
        api.get('/api/admin/users'),
        api.get('/api/admin/restaurants'),
      ]);
      setStats(sRes.data);
      setOrders(oRes.data);
      setUsers(uRes.data);
      setRests(rRes.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const revenue = orders
    .filter(o => o.status === 'DELIVERED')
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

  const CARDS = [
    { label: 'Total Users',       value: stats?.totalUsers      ?? '—', icon: <Users size={22}/>,       color: '#2D89EF' },
    { label: 'Restaurants',       value: stats?.totalRestaurants ?? '—', icon: <Store size={22}/>,       color: '#8E44AD' },
    { label: 'Total Orders',      value: stats?.totalOrders      ?? '—', icon: <ShoppingBag size={22}/>, color: '#FF5200' },
    { label: 'Revenue (Delivered)', value: `₹${revenue.toFixed(0)}`, icon: <TrendingUp size={22}/>,   color: '#0F8A65' },
  ];

  return (
    <div className="admin-page page">
      <div className="container">
        <div className="admin-header">
          <div>
            <h1 className="admin-title">Admin Dashboard</h1>
            <p className="admin-sub">QuickBite platform overview</p>
          </div>
          <button className="btn btn-outline btn-sm" onClick={load} disabled={loading}>
            <RefreshCw size={14}/> {loading ? 'Loading…' : 'Refresh'}
          </button>
        </div>

        {/* Stat cards */}
        <div className="stat-cards">
          {CARDS.map(c => (
            <div key={c.label} className="stat-card">
              <div className="stat-icon" style={{ background: c.color + '18', color: c.color }}>
                {c.icon}
              </div>
              <div>
                <p className="stat-value">{c.value}</p>
                <p className="stat-label">{c.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="admin-tabs">
          {['overview','orders','users','restaurants'].map(t => (
            <button key={t} className={`admin-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* Content */}
        {tab === 'overview' && (
          <div className="overview-grid">
            <div className="table-card">
              <h3 className="table-title">Recent Orders</h3>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr><th>#</th><th>Restaurant</th><th>Amount</th><th>Status</th><th>Date</th></tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 10).map(o => (
                      <tr key={o.id}>
                        <td className="order-num-cell">#{o.orderNumber}</td>
                        <td>{o.restaurantName}</td>
                        <td>₹{Number(o.totalAmount).toFixed(0)}</td>
                        <td>
                          <span className="status-pill" style={{ background: (STATUS_COLORS[o.status] || '#999') + '20', color: STATUS_COLORS[o.status] || '#999' }}>
                            {o.status.replace(/_/g,' ')}
                          </span>
                        </td>
                        <td className="date-cell">
                          {new Date(o.createdAt).toLocaleDateString('en-IN',{ day:'numeric', month:'short' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="table-card">
              <h3 className="table-title">Order Status Breakdown</h3>
              {Object.entries(
                orders.reduce((acc, o) => { acc[o.status] = (acc[o.status] || 0) + 1; return acc; }, {})
              ).map(([status, count]) => (
                <div key={status} className="status-bar-row">
                  <span className="status-bar-label">{status.replace(/_/g,' ')}</span>
                  <div className="status-bar-wrap">
                    <div className="status-bar-fill"
                      style={{ width: `${(count / orders.length) * 100}%`, background: STATUS_COLORS[status] || '#999' }} />
                  </div>
                  <span className="status-bar-count">{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="table-card">
            <h3 className="table-title">All Orders ({orders.length})</h3>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>#</th><th>Restaurant</th><th>Amount</th><th>Payment</th><th>Status</th><th>Date</th></tr>
                </thead>
                <tbody>
                  {orders.map(o => (
                    <tr key={o.id}>
                      <td className="order-num-cell">#{o.orderNumber}</td>
                      <td>{o.restaurantName || '—'}</td>
                      <td>₹{Number(o.totalAmount).toFixed(0)}</td>
                      <td>
                        <span style={{ color: o.paymentStatus === 'SUCCESS' ? 'var(--success)' : 'var(--warning)', fontWeight: 600, fontSize: 12 }}>
                          {o.paymentStatus || 'N/A'}
                        </span>
                      </td>
                      <td>
                        <span className="status-pill" style={{ background: (STATUS_COLORS[o.status]||'#999')+'20', color: STATUS_COLORS[o.status]||'#999' }}>
                          {o.status.replace(/_/g,' ')}
                        </span>
                      </td>
                      <td className="date-cell">
                        {new Date(o.createdAt).toLocaleDateString('en-IN',{ day:'numeric', month:'short', year:'2-digit' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="table-card">
            <h3 className="table-title">All Users ({users.length})</h3>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Verified</th><th>Active</th></tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td>{u.id}</td>
                      <td>{u.name}</td>
                      <td className="email-cell">{u.email}</td>
                      <td><span className={`role-pill role-${u.role?.toLowerCase()}`}>{u.role}</span></td>
                      <td>{u.isEmailVerified ? '✅' : '❌'}</td>
                      <td>{u.isActive ? '✅' : '❌'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'restaurants' && (
          <div className="table-card">
            <h3 className="table-title">All Restaurants ({rests.length})</h3>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>ID</th><th>Name</th><th>Cuisine</th><th>City</th><th>Rating</th><th>Open</th></tr>
                </thead>
                <tbody>
                  {rests.map(r => (
                    <tr key={r.id}>
                      <td>{r.id}</td>
                      <td>{r.name}</td>
                      <td>{r.cuisineType}</td>
                      <td>{r.city}</td>
                      <td>⭐ {Number(r.avgRating).toFixed(1)}</td>
                      <td>{r.isOpen ? '🟢 Open' : '🔴 Closed'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
