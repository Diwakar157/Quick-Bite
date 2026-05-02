import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, CreditCard, CheckCircle, ArrowLeft } from 'lucide-react';
import { orderAPI, paymentAPI } from '../api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './CheckoutPage.css';

const STEPS = ['Address', 'Review', 'Payment'];

export default function CheckoutPage() {
  const navigate  = useNavigate();
  const { user }  = useAuth();
  const { cart, fetchCart } = useCart();

  const [step, setStep]           = useState(0);
  const [address, setAddress]     = useState(user?.address || '');
  const [instructions, setInstr]  = useState('');
  const [createdOrder, setOrder]  = useState(null);
  const [loading, setLoading]     = useState(false);
  const [paid, setPaid]           = useState(false);

  if (!cart?.items?.length) {
    navigate('/cart');
    return null;
  }

  // Step 0 → 1: Save address
  const handleAddressNext = (e) => {
    e.preventDefault();
    if (!address.trim()) { toast.error('Enter a delivery address'); return; }
    setStep(1);
  };

  // Step 1 → 2: Place order
  const placeOrder = async () => {
    setLoading(true);
    try {
      const items = cart.items.map(i => ({
        menuItemId: i.menuItemId,
        quantity: i.quantity,
      }));
      const { data: order } = await orderAPI.createOrder({
        restaurantId: cart.restaurantId,
        items,
        deliveryAddress: address,
        specialInstructions: instructions,
      });
      setOrder(order);
      setStep(2);
      toast.success('Order placed! Proceed to payment.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not place order');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Initiate Razorpay payment
  const handlePayment = async () => {
    setLoading(true);
    try {
      const { data: payOrder } = await paymentAPI.createOrder(createdOrder.id);

      const options = {
        key: payOrder.keyId,
        amount: Math.round(payOrder.amount * 100),
        currency: payOrder.currency,
        name: 'QuickBite',
        description: `Order #${createdOrder.orderNumber}`,
        order_id: payOrder.razorpayOrderId,
        prefill: {
          name:    payOrder.customerName,
          email:   payOrder.customerEmail,
          contact: payOrder.customerPhone || '',
        },
        theme: { color: '#FF5200' },
        handler: async (response) => {
          try {
            await paymentAPI.verify({
              razorpayOrderId:   response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            setPaid(true);
            await fetchCart();
            toast.success('Payment successful! 🎉');
          } catch (err) {
            toast.error('Payment verification failed');
          }
        },
        modal: {
          ondismiss: () => toast('Payment cancelled', { icon: '⚠️' }),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', () => toast.error('Payment failed. Please try again.'));
      rzp.open();

    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not initiate payment');
    } finally {
      setLoading(false);
    }
  };

  // ── Payment success screen ──
  if (paid) return (
    <div className="checkout-page page">
      <div className="checkout-success">
        <div className="success-icon-wrap">
          <CheckCircle size={64} color="#0F8A65" />
        </div>
        <h2>Payment Successful! 🎉</h2>
        <p>Your order <strong>#{createdOrder?.orderNumber}</strong> has been placed.</p>
        <p className="success-sub">We'll notify you when your food is on its way.</p>
        <div className="success-actions">
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/orders')}>
            Track My Order
          </button>
          <button className="btn btn-outline btn-lg" onClick={() => navigate('/')}>
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="checkout-page page">
      <div className="container">
        <div className="checkout-header">
          <button className="back-btn-co" onClick={() => step > 0 ? setStep(s => s-1) : navigate('/cart')}>
            <ArrowLeft size={16}/> Back
          </button>
          <h1 className="checkout-title">Checkout</h1>
        </div>

        {/* Step indicator */}
        <div className="co-steps">
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <div className={`co-step ${i <= step ? 'done' : ''} ${i === step ? 'active' : ''}`}>
                <div className="co-step-dot">{i < step ? '✓' : i + 1}</div>
                <span>{s}</span>
              </div>
              {i < STEPS.length - 1 && <div className={`co-step-line ${i < step ? 'done' : ''}`} />}
            </React.Fragment>
          ))}
        </div>

        <div className="checkout-layout">
          {/* Left panel */}
          <div className="checkout-main">
            {/* Step 0: Address */}
            {step === 0 && (
              <div className="co-card">
                <h3 className="co-card-title"><MapPin size={18}/> Delivery Address</h3>
                <form onSubmit={handleAddressNext}>
                  <div className="form-group">
                    <label className="form-label">Full Address</label>
                    <textarea
                      className="form-input address-textarea"
                      rows={3}
                      placeholder="House/Flat No., Street, Landmark, City, PIN"
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Special Instructions (optional)</label>
                    <textarea
                      className="form-input"
                      rows={2}
                      placeholder="e.g. No onions, Extra spicy, Gate code 1234..."
                      value={instructions}
                      onChange={e => setInstr(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary btn-lg co-next-btn">
                    Continue to Review
                  </button>
                </form>
              </div>
            )}

            {/* Step 1: Review order */}
            {step === 1 && (
              <div className="co-card">
                <h3 className="co-card-title">📋 Review Your Order</h3>
                <div className="review-address">
                  <MapPin size={14}/> <span>{address}</span>
                </div>
                <div className="review-items">
                  {cart.items.map(item => (
                    <div key={item.cartItemId} className="review-item">
                      <span className={`veg-dot ${item.isVeg ? 'veg' : 'nonveg'}`} />
                      <span className="review-item-name">{item.name}</span>
                      <span className="review-item-qty">×{item.quantity}</span>
                      <span className="review-item-price">₹{Number(item.itemTotal).toFixed(0)}</span>
                    </div>
                  ))}
                </div>
                {instructions && (
                  <p className="review-instructions">📝 {instructions}</p>
                )}
                <button
                  className="btn btn-primary btn-lg co-next-btn"
                  onClick={placeOrder}
                  disabled={loading}
                >
                  {loading ? 'Placing order...' : 'Place Order & Pay'}
                </button>
              </div>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <div className="co-card">
                <h3 className="co-card-title"><CreditCard size={18}/> Payment</h3>
                <div className="payment-info">
                  <div className="order-placed-badge">
                    <CheckCircle size={16} color="var(--success)"/>
                    <span>Order #{createdOrder?.orderNumber} placed!</span>
                  </div>
                  <p className="payment-subtitle">Complete your payment to confirm the order</p>
                  <div className="razorpay-logo-strip">
                    <span>Secure payment powered by</span>
                    <strong style={{color:'#2D89EF'}}>Razorpay</strong>
                  </div>
                </div>
                <button
                  className="btn btn-primary btn-lg co-next-btn razorpay-btn"
                  onClick={handlePayment}
                  disabled={loading}
                >
                  {loading ? 'Loading...' : `Pay ₹${Number(cart.total).toFixed(2)}`}
                </button>
              </div>
            )}
          </div>

          {/* Right: Order summary */}
          <div className="co-summary">
            <h3 className="summary-title">Order Summary</h3>
            <div className="co-restaurant-name">🏪 {cart.restaurantName}</div>
            {cart.items.map(item => (
              <div key={item.cartItemId} className="co-sum-item">
                <span>{item.name} ×{item.quantity}</span>
                <span>₹{Number(item.itemTotal).toFixed(0)}</span>
              </div>
            ))}
            <div className="divider" />
            <div className="co-sum-item"><span>Subtotal</span><span>₹{Number(cart.subtotal).toFixed(2)}</span></div>
            <div className="co-sum-item"><span>Delivery</span><span>{cart.deliveryFee === 0 ? 'FREE' : `₹${cart.deliveryFee}`}</span></div>
            <div className="co-sum-item"><span>Taxes</span><span>₹{Number(cart.taxes).toFixed(2)}</span></div>
            <div className="divider" />
            <div className="co-sum-item co-sum-total">
              <span>Total</span><span>₹{Number(cart.total).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
