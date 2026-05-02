import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, Plus, Minus, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import './CartPage.css';

export default function CartPage() {
  const navigate = useNavigate();
  const { cart, loading, updateQuantity, removeFromCart, clearCart } = useCart();
  const [clearing, setClearing] = useState(false);

  const handleClear = async () => {
    if (!window.confirm('Clear your cart?')) return;
    setClearing(true);
    try { await clearCart(); toast.success('Cart cleared'); }
    catch { toast.error('Failed to clear cart'); }
    finally { setClearing(false); }
  };

  const handleQtyChange = async (item, delta) => {
    const newQty = item.quantity + delta;
    try {
      if (newQty === 0) await removeFromCart(item.menuItemId, cart.restaurantId);
      else              await updateQuantity(item.menuItemId, cart.restaurantId, newQty);
    } catch { toast.error('Could not update quantity'); }
  };

  if (loading) return (
    <div className="page" style={{ paddingTop: 100 }}>
      <div className="container">
        {[...Array(3)].map((_,i) => (
          <div key={i} className="skeleton" style={{ height: 80, marginBottom: 12, borderRadius: 12 }} />
        ))}
      </div>
    </div>
  );

  if (!cart?.items?.length) return (
    <div className="page">
      <div className="container">
        <div className="empty-state" style={{ paddingTop: 120 }}>
          <div className="empty-state-icon">🛒</div>
          <h3>Your cart is empty</h3>
          <p>Looks like you haven't added anything yet. Start ordering!</p>
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/restaurants')}>
            <ShoppingBag size={18} /> Explore Restaurants
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="cart-page page">
      <div className="container">
        <div className="cart-header">
          <div>
            <h1 className="section-title">Your Cart</h1>
            <p className="section-subtitle">{cart.restaurantName} • {cart.itemCount} item{cart.itemCount !== 1 ? 's' : ''}</p>
          </div>
          <button className="clear-cart-btn" onClick={handleClear} disabled={clearing}>
            <Trash2 size={14} /> {clearing ? 'Clearing...' : 'Clear Cart'}
          </button>
        </div>

        <div className="cart-layout">
          {/* Items */}
          <div className="cart-items-panel">
            <div className="cart-items-list">
              {cart.items.map(item => (
                <div key={item.cartItemId} className="cart-item">
                  <div className={`veg-dot ${item.isVeg ? 'veg' : 'nonveg'}`} />
                  <div className="cart-item-info">
                    <p className="cart-item-name">{item.name}</p>
                    <p className="cart-item-price">₹{Number(item.price).toFixed(0)} each</p>
                  </div>
                  <div className="cart-qty-ctrl">
                    <button className="cart-qty-btn" onClick={() => handleQtyChange(item, -1)}>
                      <Minus size={13} />
                    </button>
                    <span className="cart-qty-val">{item.quantity}</span>
                    <button className="cart-qty-btn" onClick={() => handleQtyChange(item, +1)}>
                      <Plus size={13} />
                    </button>
                  </div>
                  <p className="cart-item-total">₹{Number(item.itemTotal).toFixed(0)}</p>
                </div>
              ))}
            </div>

            {/* Add more items */}
            <button className="add-more-btn" onClick={() => navigate(`/restaurant/${cart.restaurantId}/menu`)}>
              + Add more items from {cart.restaurantName}
            </button>
          </div>

          {/* Summary */}
          <div className="cart-summary">
            <h3 className="summary-title">Bill Details</h3>

            <div className="summary-rows">
              <div className="summary-row">
                <span>Item total</span>
                <span>₹{Number(cart.subtotal).toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Delivery fee</span>
                <span className={cart.deliveryFee === 0 ? 'free-text' : ''}>
                  {cart.deliveryFee === 0 ? 'FREE' : `₹${Number(cart.deliveryFee).toFixed(2)}`}
                </span>
              </div>
              <div className="summary-row">
                <span>Taxes & charges</span>
                <span>₹{Number(cart.taxes).toFixed(2)}</span>
              </div>
              <div className="divider" />
              <div className="summary-row total-row">
                <span>Total</span>
                <span>₹{Number(cart.total).toFixed(2)}</span>
              </div>
            </div>

            <button
              className="btn btn-primary btn-lg checkout-btn"
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout <ArrowRight size={18} />
            </button>

            <p className="savings-note">
              🎉 You're saving ₹{Number(cart.deliveryFee > 0 ? 0 : 0).toFixed(0)} on this order
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
