import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Star, Bike, Leaf } from 'lucide-react';
import './RestaurantCard.css';

const PLACEHOLDER_IMG = 'https://via.placeholder.com/400x200/FF5200/FFFFFF?text=🍽️';

export default function RestaurantCard({ restaurant }) {
  const navigate = useNavigate();
  const {
    id, name, cuisineType, avgRating, totalReviews,
    avgDeliveryTime, deliveryFee, minOrderAmount,
    isPureVeg, isOpen, logoUrl, bannerUrl, description
  } = restaurant;

  return (
    <div
      className={`restaurant-card ${!isOpen ? 'closed' : ''}`}
      onClick={() => navigate(`/restaurant/${id}/menu`)}
    >
      {/* Image */}
      <div className="restaurant-img-wrap">
        <img
          src={bannerUrl || logoUrl || PLACEHOLDER_IMG}
          alt={name}
          className="restaurant-img"
          onError={e => { e.target.src = PLACEHOLDER_IMG; }}
        />
        {!isOpen && <div className="closed-overlay"><span>Currently Closed</span></div>}
        {isPureVeg && (
          <div className="pure-veg-tag">
            <Leaf size={12} /> Pure Veg
          </div>
        )}
      </div>

      {/* Info */}
      <div className="restaurant-info">
        <div className="restaurant-header">
          <h3 className="restaurant-name">{name}</h3>
          <div className="rating">
            <Star size={12} fill="currentColor" /> {Number(avgRating).toFixed(1)}
          </div>
        </div>

        <p className="restaurant-cuisine">{cuisineType}</p>
        <p className="restaurant-desc">{description}</p>

        <div className="restaurant-meta">
          <span className="meta-item">
            <Clock size={13} /> {avgDeliveryTime} mins
          </span>
          <span className="meta-dot" />
          <span className="meta-item">
            <Bike size={13} /> {deliveryFee === 0 ? 'Free delivery' : `₹${deliveryFee} delivery`}
          </span>
          {minOrderAmount > 0 && (
            <>
              <span className="meta-dot" />
              <span className="meta-item">₹{minOrderAmount} min</span>
            </>
          )}
        </div>

        <div className="restaurant-footer">
          <span className="review-count">{totalReviews} reviews</span>
        </div>
      </div>
    </div>
  );
}
