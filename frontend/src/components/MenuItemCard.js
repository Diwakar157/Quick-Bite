import React from 'react';
import { Plus, Minus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './MenuItemCard.css';

const FOOD_IMG = 'https://via.placeholder.com/120x120/FF5200/FFFFFF?text=🍽️';

export default function MenuItemCard({ item, restaurantId }) {
  const { isAuthenticated, isCustomer } = useAuth();
  const { addToCart, updateQuantity, removeFromCart, getItemQuantity, restaurantId: cartRestId } = useCart();

  const quantity = getItemQuantity(item.id);
  const effectivePrice = item.discountedPrice ?? item.price;
  const hasDiscount = item.discountedPrice && item.discountedPrice < item.price;

  const handleAdd = async () => {
    if (!isAuthenticated || !isCustomer) {
      toast.error('Please login as a customer to add items');
      return;
    }
    try {
      await addToCart(item.id, restaurantId, 1);
      toast.success(`${item.name} added to cart!`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not add to cart';
      toast.error(msg);
    }
  };

  const handleIncrease = async () => {
    try {
      await updateQuantity(item.id, restaurantId, quantity + 1);
    } catch (err) {
      toast.error('Could not update cart');
    }
  };

  const handleDecrease = async () => {
    try {
      if (quantity === 1) {
        await removeFromCart(item.id, restaurantId);
      } else {
        await updateQuantity(item.id, restaurantId, quantity - 1);
      }
    } catch (err) {
      toast.error('Could not update cart');
    }
  };

  return (
    <div className={`menu-item-card ${!item.isAvailable ? 'unavailable' : ''}`}>
      <div className="menu-item-content">
        {/* Badges */}
        <div className="menu-item-top">
          <div className={`veg-dot ${item.isVeg ? 'veg' : 'nonveg'}`} title={item.isVeg ? 'Vegetarian' : 'Non-vegetarian'} />
          {item.isBestseller && <span className="bestseller-tag">⭐ Bestseller</span>}
        </div>

        {/* Name & Description */}
        <h4 className="menu-item-name">{item.name}</h4>

        {/* Price */}
        <div className="menu-item-price">
          <span className="price-main">₹{Number(effectivePrice).toFixed(0)}</span>
          {hasDiscount && (
            <span className="price-original">₹{Number(item.price).toFixed(0)}</span>
          )}
        </div>

        {item.description && (
          <p className="menu-item-desc">{item.description}</p>
        )}

        <div className="menu-item-tags">
          {item.spiceLevel && item.spiceLevel !== 'MILD' && (
            <span className="spice-tag">
              {item.spiceLevel === 'HOT' ? '🌶️ Hot' :
               item.spiceLevel === 'EXTRA_HOT' ? '🌶️🌶️ Extra Hot' : '🌶️ Medium'}
            </span>
          )}
          {item.prepTime && (
            <span className="prep-tag">~{item.prepTime} min</span>
          )}
          {item.calories && (
            <span className="prep-tag">{item.calories} cal</span>
          )}
        </div>
      </div>

      {/* Image + Add button */}
      <div className="menu-item-right">
        <div className="menu-img-wrap">
          <img
            src={item.imageUrl || FOOD_IMG}
            alt={item.name}
            className="menu-img"
            onError={e => { e.target.src = FOOD_IMG; }}
          />
        </div>

        {item.isAvailable ? (
          quantity === 0 ? (
            <button className="add-btn" onClick={handleAdd}>ADD</button>
          ) : (
            <div className="quantity-ctrl">
              <button className="qty-btn" onClick={handleDecrease}>
                <Minus size={14} />
              </button>
              <span className="qty-value">{quantity}</span>
              <button className="qty-btn" onClick={handleIncrease}>
                <Plus size={14} />
              </button>
            </div>
          )
        ) : (
          <span className="unavailable-tag">Unavailable</span>
        )}
      </div>
    </div>
  );
}
