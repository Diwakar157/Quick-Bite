import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, ChevronRight, ShoppingBag } from 'lucide-react';
import { orderAPI } from '../api';
import './OrdersPage.css';

const STATUS_LABELS = {
  CREATED:          { label: 'Created',          color: '#93959F', bg: '#F5F5F5' },
  PAYMENT_PENDING:  { label: 'Payment Pending',   color: '#E67E22', bg: '#FEF9E7' },
  PAID:             { label: 'Paid',              color: '#0F8A65', bg: '#EAF7F0' },
  ACCEPTED:         { label: 'Accepted',          color: '#2D89EF', bg: '#EBF4FF' },
  PREPARING:        { label: 'Preparing',         color: '#8E44AD', bg: '#F5EEF8' },
  OUT_FOR_DELIVERY: { label: 'Out for Delivery',  color: '#FF5200', bg: '#FFF3EE' },
  DELIVERED:        { label: 'Delivered ✓',       color: '#0F8A65', bg: '#EAF7F0' },
  CANCELLED:        { label: 'Cancelled',         color: '#D93025', bg: '#FFF5F5' },
  REFUNDED:         { label: 'Refunded',          color: '#7F8C8D', bg: '#F5F5F5' },
};

function StatusBadge({ status }) {
  const s = STATUS_LABELS[status] || { label: status, color: '#666', bg: '#eee' };
  return (
    <span className="status-badge" style={{ color: s.color, background: s.bg }}>
      {s.label}
    </span>
  );
}

export default function OrdersPage() {
  const navigate = useNavigate();
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.getMyOrders()
      .then(r => setOrders(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="page" style={{ paddingTop: 100 }}>
      <div className="container">
        {[...Array(4)].map((_,i) => (
          <div key={i} className="skeleton" style={{ height: 110, marginBottom: 16, borderRadius: 12 }} />
        ))}
      </div>
    </div>
  );

  if (!orders.length) return (
    <div className="page">
      <div className="empty-state" style={{ paddingTop: 120 }}>
        <div className="empty-state-icon">📦</div>
        <h3>No orders yet</h3>
        <p>Your order history will appear here once you place your first order</p>
        <button className="btn btn-primary btn-lg" onClick={() => navigate('/restaurants')}>
          <ShoppingBag size={18}/> Order Now
        </button>
      </div>
    </div>
  );

  return (
    <div className="orders-page page">
      <div className="container">
        <h1 className="section-title" style={{ paddingTop: 32, marginBottom: 24 }}>My Orders</h1>

        <div className="orders-list">
          {orders.map(order => (
            <div
              key={order.id}
              className="order-card"
              onClick={() => navigate(`/orders/${order.id}`)}
            >
              <div className="order-card-main">
                <div className="order-restaurant">
                  <h3 className="order-rest-name">{order.restaurantName}</h3>
                  <StatusBadge status={order.status} />
                </div>

                <p className="order-items-preview">
                  {order.items?.slice(0,3).map(i => i.itemName).join(', ')}
                  {order.items?.length > 3 ? ` +${order.items.length - 3} more` : ''}
                </p>

                <div className="order-meta">
                  <span className="order-number">#{order.orderNumber}</span>
                  <span className="order-sep">•</span>
                  <span className="order-date">
                    <Clock size={12}/>
                    {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                  </span>
                  <span className="order-sep">•</span>
                  <span className="order-total">₹{Number(order.totalAmount).toFixed(2)}</span>
                </div>
              </div>

              <div className="order-card-right">
                <ChevronRight size={18} color="var(--text-muted)" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
