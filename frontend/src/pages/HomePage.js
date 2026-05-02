import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Zap, Shield, Star, ChevronRight } from 'lucide-react';
import { restaurantAPI, recommendationAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import RestaurantCard from '../components/RestaurantCard';
import toast from 'react-hot-toast';
import './HomePage.css';

const CUISINES = ['🍕 Pizza','🍔 Burgers','🍜 Chinese','🍣 Sushi','🌮 Mexican','🥗 Healthy','🍛 Indian','☕ Cafe'];

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch]             = useState('');
  const [topRestaurants, setTop]        = useState([]);
  const [recommendations, setReco]      = useState(null);
  const [loading, setLoading]           = useState(true);

  useEffect(() => {
    loadTop();
    if (isAuthenticated) loadRecommendations();
  }, [isAuthenticated]);

  const loadTop = async () => {
    try {
      const { data } = await restaurantAPI.getAll({ sortBy: 'rating' });
      setTop(data.slice(0, 6));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const loadRecommendations = async () => {
    try {
      const { data } = await recommendationAPI.get();
      setReco(data);
    } catch (e) { /* silent */ }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/restaurants?search=${encodeURIComponent(search)}`);
  };

  return (
    <div className="home-page page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content container">
          <div className="hero-badge">🚀 Fast Delivery • 500+ Restaurants</div>
          <h1 className="hero-title">
            Delicious food,<br />
            <span className="hero-accent">delivered fast</span>
          </h1>
          <p className="hero-subtitle">
            Order from your favourite restaurants and track your food in real time.
          </p>

          <form className="search-bar" onSubmit={handleSearch}>
            <MapPin size={18} className="search-icon-left" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search restaurants or cuisines..."
              className="search-input"
            />
            <button type="submit" className="search-btn">
              <Search size={18} /> Search
            </button>
          </form>

          {/* Cuisine chips */}
          <div className="cuisine-chips">
            {CUISINES.map(c => (
              <button
                key={c}
                className="cuisine-chip"
                onClick={() => navigate(`/restaurants?search=${c.split(' ')[1]}`)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="hero-decoration">
          <div className="hero-circle circle-1" />
          <div className="hero-circle circle-2" />
          <div className="hero-circle circle-3" />
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="container">
          <div className="features-grid">
            {[
              { icon: <Zap size={24}/>, title: '30 min delivery', desc: 'Lightning fast delivery to your door' },
              { icon: <Shield size={24}/>, title: 'Safe & Secure', desc: 'Contactless delivery with safety standards' },
              { icon: <Star size={24}/>, title: 'Top Rated', desc: 'Curated restaurants with best ratings' },
            ].map((f, i) => (
              <div className="feature-card" key={i}>
                <div className="feature-icon">{f.icon}</div>
                <div>
                  <h4>{f.title}</h4>
                  <p>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Personalized Recommendations */}
      {recommendations?.personalizedItems?.length > 0 && (
        <section className="reco-section container">
          <div className="section-header">
            <div>
              <h2 className="section-title">🎯 Recommended For You</h2>
              <p className="section-subtitle">Based on your order history</p>
            </div>
          </div>
          <div className="reco-scroll">
            {recommendations.personalizedItems.map(item => (
              <div key={item.id} className="reco-card">
                <div className="reco-img-wrap">
                  <img
                    src={item.imageUrl || 'https://via.placeholder.com/120x120/FF5200/fff?text=🍽️'}
                    alt={item.name}
                    onError={e => { e.target.src = 'https://via.placeholder.com/120x120/FF5200/fff?text=🍽️'; }}
                  />
                </div>
                <p className="reco-name">{item.name}</p>
                <p className="reco-price">₹{Number(item.discountedPrice ?? item.price).toFixed(0)}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Top Restaurants */}
      <section className="restaurants-section container">
        <div className="section-header">
          <div>
            <h2 className="section-title">🔥 Top Restaurants</h2>
            <p className="section-subtitle">Best restaurants near you, sorted by rating</p>
          </div>
          <button className="see-all-btn" onClick={() => navigate('/restaurants')}>
            See all <ChevronRight size={16} />
          </button>
        </div>

        {loading ? (
          <div className="restaurants-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 300, borderRadius: 12 }} />
            ))}
          </div>
        ) : (
          <div className="restaurants-grid">
            {topRestaurants.map(r => (
              <RestaurantCard key={r.id} restaurant={r} />
            ))}
          </div>
        )}
      </section>

      {/* Popular items */}
      {recommendations?.popularItems?.length > 0 && (
        <section className="reco-section container" style={{ marginBottom: 48 }}>
          <div className="section-header">
            <div>
              <h2 className="section-title">🌟 Most Popular Dishes</h2>
              <p className="section-subtitle">Loved by thousands of customers</p>
            </div>
          </div>
          <div className="reco-scroll">
            {recommendations.popularItems.map(item => (
              <div key={item.id} className="reco-card">
                <div className="reco-img-wrap">
                  <img
                    src={item.imageUrl || 'https://via.placeholder.com/120x120/FF5200/fff?text=🍽️'}
                    alt={item.name}
                    onError={e => { e.target.src = 'https://via.placeholder.com/120x120/FF5200/fff?text=🍽️'; }}
                  />
                </div>
                <p className="reco-name">{item.name}</p>
                <p className="reco-price">₹{Number(item.discountedPrice ?? item.price).toFixed(0)}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
