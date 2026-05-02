import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Clock, MapPin, Phone } from 'lucide-react';
import { orderAPI } from '../api';
import './OrderTracking.css';

const FLOW = [
  { status: 'PAYMENT_PENDING', label: 'Payment Pending',   icon: '💳', desc: 'Waiting for payment confirmation' },
  { status: 'PAID',            label: 'Payment Confirmed', icon: '✅', desc: 'Payment received successfully' },
  { status: 'ACCEPTED',        label: 'Order Accepted',    icon: '🏪', desc: 'Restaurant has accepted your order' },
  { status: 'PREPARING',       label: 'Preparing Food',    icon: '👨‍🍳', desc: 'Chef is preparing your delicious meal' },
  { status: 'OUT_FOR_DELIVERY',label: 'Out for Delivery',  icon: '🛵', desc: 'Your order is on its way!' },
  { status: 'DELIVERED',       label: 'Delivered!',        icon: '🎉', desc: 'Order delivered. Enjoy your meal!' },
];

const TERMINAL = ['DELIVERED', 'CANCELLED', 'REFUNDED'];
const POLL_INTERVAL = 10000; // 10 seconds

export default function OrderTracking() {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const [order, setOrder]   = useState(null);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef(null);

  const fetchOrder = async () => {
    try {
      const { data } = await orderAPI.getOrder(id);
      setOrder(data);
      if (TERMINAL.includes(data.status)) {
        clearInterval(timerRef.current);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    timerRef.current = setInterval(fetchOrder, POLL_INTERVAL);
    return () => clearInterval(timerRef.current);
  }, [id]);

  const currentStepIdx = FLOW.findIndex(f => f.status === order?.status);
  const isCancelled = ['CANCELLED', 'REFUNDED'].includes(order?.status);

  if (loading) return (
    <div className="page" style={{ paddingTop: 120 }}>
      <div className="container">
        <div className="skeleton" style={{ height: 300, borderRadius: 16 }} />
      </div>
    </div>
  );

  if (!order) return (
    <div className="page empty-state"><p>Order not found</p></div>
  );

  return (
    <div className="tracking-page page">
      <div className="container">
        <button className="back-btn" style={{ marginTop: 32, marginBottom: 20, display:'flex',alignItems:'center',gap:6,background:'none',border:'none',cursor:'pointer',fontSize:13,fontWeight:600,color:'var(--text-secondary)' }}
          onClick={() => navigate('/orders')}>
          <ArrowLeft size={16}/> My Orders
        </button>

        <div className="tracking-layout">
          {/* Left: Status tracker */}
          <div className="tracking-panel">
            <div className="tracking-header">
              <div>
                <h2 className="tracking-title">
                  {isCancelled ? '❌ Order Cancelled' : 'Tracking Order'}
                </h2>
                <p className="tracking-order-num">#{order.orderNumber}</p>
              </div>
              <div className="tracking-eta">
                <Clock size={16}/>
                <span>
                  {order.status === 'DELIVERED'
                    ? 'Delivered'
                    : isCancelled
                    ? 'Cancelled'
                    : `~${order.estimatedDeliveryTime || 30} mins`}
                </span>
              </div>
            </div>

            {isCancelled ? (
              <div className="cancelled-info">
                <p>Your order has been cancelled.</p>
                {order.status === 'REFUNDED' && <p>Refund has been processed.</p>}
              </div>
            ) : (
              <div className="tracking-steps">
                {FLOW.map((step, idx) => {
                  const isDone    = currentStepIdx > idx;
                  const isCurrent = currentStepIdx === idx;
                  return (
                    <div key={step.status} className={`tracking-step ${isDone ? 'done' : ''} ${isCurrent ? 'current' : ''}`}>
                      <div className="step-track">
                        <div className="step-circle">
                          {isDone ? <CheckCircle size={18} /> : <span>{step.icon}</span>}
                        </div>
                        {idx < FLOW.length - 1 && (
                          <div className={`step-connector ${isDone ? 'filled' : ''}`} />
                        )}
                      </div>
                      <div className="step-info">
                        <p className="step-label">{step.label}</p>
                        {isCurrent && <p className="step-desc">{step.desc}</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Simulated map */}
            {order.status === 'OUT_FOR_DELIVERY' && (
              <div className="delivery-map-placeholder">
                <div className="map-overlay">
                  <span className="map-rider">🛵</span>
                  <p>Your rider is on the way</p>
                  <p className="map-sub">Live location updates every 30s</p>
                </div>
              </div>
            )}
          </div>

          {/* Right: Order details */}
          <div className="tracking-details">
            <div className="detail-card">
              <h3 className="detail-title">🏪 {order.restaurantName}</h3>
              <div className="detail-items">
                {order.items?.map((item, i) => (
                  <div key={i} className="detail-item">
                    <span className={`veg-dot ${item.isVeg ? 'veg' : 'nonveg'}`} />
                    <span className="detail-item-name">{item.itemName}</span>
                    <span className="detail-item-qty">×{item.quantity}</span>
                    <span className="detail-item-price">₹{Number(item.subtotal).toFixed(0)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="detail-card">
              <h3 className="detail-title">💰 Bill Summary</h3>
              <div className="bill-row"><span>Subtotal</span><span>₹{Number(order.subtotal).toFixed(2)}</span></div>
              <div className="bill-row"><span>Delivery</span><span>₹{Number(order.deliveryFee).toFixed(2)}</span></div>
              <div className="bill-row"><span>Taxes</span><span>₹{Number(order.taxes).toFixed(2)}</span></div>
              <div className="divider" style={{ margin: '10px 0' }} />
              <div className="bill-row bill-total"><span>Total Paid</span><span>₹{Number(order.totalAmount).toFixed(2)}</span></div>
            </div>

            <div className="detail-card">
              <h3 className="detail-title"><MapPin size={15}/> Delivery Address</h3>
              <p className="delivery-addr">{order.deliveryAddress}</p>
              {order.specialInstructions && (
                <p className="delivery-notes">📝 {order.specialInstructions}</p>
              )}
            </div>

            <div className="detail-card payment-card">
              <div className="payment-status-row">
                <span>Payment</span>
                <span className={`pay-badge ${order.paymentStatus === 'SUCCESS' ? 'paid' : 'pending'}`}>
                  {order.paymentStatus === 'SUCCESS' ? '✓ Paid' : order.paymentStatus || 'Pending'}
                </span>
              </div>
            </div>

            {order.status === 'DELIVERED' && (
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
                onClick={() => navigate('/restaurants')}>
                Order Again 🛵
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
