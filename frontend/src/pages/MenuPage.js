import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, Clock, Bike, Leaf, SlidersHorizontal, ShoppingCart } from 'lucide-react';
import { restaurantAPI, menuAPI } from '../api';
import { useCart } from '../context/CartContext';
import MenuItemCard from '../components/MenuItemCard';
import './MenuPage.css';

export default function MenuPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cart, itemCount, cartTotal } = useCart();

  const [restaurant, setRestaurant]   = useState(null);
  const [menuGrouped, setMenuGrouped] = useState({});
  const [loading, setLoading]         = useState(true);
  const [activeCategory, setActive]   = useState('');
  const [filterVeg, setFilterVeg]     = useState(null);   // null=all, true=veg, false=nonveg
  const [sortBy, setSortBy]           = useState('default');
  const [showFilters, setShowFilters] = useState(false);
  const [minPrice, setMinPrice]       = useState('');
  const [maxPrice, setMaxPrice]       = useState('');

  useEffect(() => {
    Promise.all([
      restaurantAPI.getById(id),
      menuAPI.getMenuGrouped(id),
    ]).then(([rRes, mRes]) => {
      setRestaurant(rRes.data);
      setMenuGrouped(mRes.data);
      const first = Object.keys(mRes.data)[0];
      if (first) setActive(first);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  // Apply client-side filters
  const filteredMenu = Object.fromEntries(
    Object.entries(menuGrouped).map(([cat, items]) => {
      let filtered = items;
      if (filterVeg !== null) filtered = filtered.filter(i => i.isVeg === filterVeg);
      if (minPrice)  filtered = filtered.filter(i => Number(i.discountedPrice ?? i.price) >= Number(minPrice));
      if (maxPrice)  filtered = filtered.filter(i => Number(i.discountedPrice ?? i.price) <= Number(maxPrice));
      if (sortBy === 'price_asc')  filtered = [...filtered].sort((a,b) => Number(a.discountedPrice??a.price) - Number(b.discountedPrice??b.price));
      if (sortBy === 'price_desc') filtered = [...filtered].sort((a,b) => Number(b.discountedPrice??b.price) - Number(a.discountedPrice??a.price));
      return [cat, filtered];
    }).filter(([, items]) => items.length > 0)
  );

  const scrollToCategory = (cat) => {
    setActive(cat);
    const el = document.getElementById(`cat-${cat}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (loading) return (
    <div className="page" style={{ padding: '120px 16px 0' }}>
      <div className="container">
        <div className="skeleton" style={{ height: 200, borderRadius: 16, marginBottom: 24 }} />
        {[...Array(4)].map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 100, borderRadius: 8, marginBottom: 12 }} />
        ))}
      </div>
    </div>
  );

  if (!restaurant) return <div className="page empty-state"><p>Restaurant not found</p></div>;

  const categories = Object.keys(filteredMenu);

  return (
    <div className="menu-page page">
      {/* Restaurant Hero */}
      <div className="menu-hero">
        <div className="container">
          <button className="back-btn" onClick={() => navigate(-1)}>
            <ArrowLeft size={18} /> Back
          </button>
          <div className="menu-restaurant-info">
            <div className="restaurant-avatar">
              {restaurant.logoUrl
                ? <img src={restaurant.logoUrl} alt={restaurant.name} />
                : <span>{restaurant.name[0]}</span>}
            </div>
            <div className="restaurant-details">
              <div className="restaurant-name-row">
                <h1 className="menu-restaurant-name">{restaurant.name}</h1>
                {restaurant.isPureVeg && (
                  <span className="pure-veg-badge"><Leaf size={12}/> Pure Veg</span>
                )}
              </div>
              <p className="menu-cuisine">{restaurant.cuisineType}</p>
              <p className="menu-description">{restaurant.description}</p>
              <div className="menu-meta-row">
                <div className="rating">
                  <Star size={12} fill="currentColor" />
                  {Number(restaurant.avgRating).toFixed(1)}
                  <span style={{fontWeight:400,fontSize:11}}>({restaurant.totalReviews})</span>
                </div>
                <span className="meta-sep" />
                <span className="meta-chip"><Clock size={13}/> {restaurant.avgDeliveryTime} mins</span>
                <span className="meta-sep" />
                <span className="meta-chip">
                  <Bike size={13}/>
                  {restaurant.deliveryFee === 0 ? 'Free delivery' : `₹${restaurant.deliveryFee} delivery`}
                </span>
                {restaurant.minOrderAmount > 0 && (
                  <>
                    <span className="meta-sep" />
                    <span className="meta-chip">₹{restaurant.minOrderAmount} min order</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="menu-filter-bar">
        <div className="container menu-filter-inner">
          <div className="veg-filters">
            <button className={`veg-pill ${filterVeg === null ? 'active' : ''}`} onClick={() => setFilterVeg(null)}>All</button>
            <button className={`veg-pill veg ${filterVeg === true ? 'active' : ''}`} onClick={() => setFilterVeg(filterVeg === true ? null : true)}>
              <span className="veg-dot veg" /> Veg
            </button>
            <button className={`veg-pill nonveg ${filterVeg === false ? 'active' : ''}`} onClick={() => setFilterVeg(filterVeg === false ? null : false)}>
              <span className="veg-dot nonveg" /> Non-Veg
            </button>
          </div>
          <div className="menu-sort-filters">
            <button className={`filter-btn ${showFilters ? 'active' : ''}`} onClick={() => setShowFilters(!showFilters)}>
              <SlidersHorizontal size={14}/> Filters
            </button>
            <select className="sort-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
              <option value="default">Default</option>
              <option value="price_asc">Price: Low → High</option>
              <option value="price_desc">Price: High → Low</option>
            </select>
          </div>
        </div>

        {showFilters && (
          <div className="price-filter container">
            <span className="price-filter-label">Price Range</span>
            <input className="price-input" type="number" placeholder="Min ₹" value={minPrice} onChange={e => setMinPrice(e.target.value)} />
            <span>—</span>
            <input className="price-input" type="number" placeholder="Max ₹" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} />
            <button className="btn btn-outline btn-sm" onClick={() => { setMinPrice(''); setMaxPrice(''); }}>Clear</button>
          </div>
        )}
      </div>

      {/* Body: sidebar + menu */}
      <div className="menu-body container">
        {/* Category Sidebar */}
        {categories.length > 1 && (
          <aside className="category-sidebar">
            {categories.map(cat => (
              <button
                key={cat}
                className={`category-btn ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => scrollToCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </aside>
        )}

        {/* Menu items */}
        <main className="menu-main">
          {categories.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🔍</div>
              <h3>No items match your filters</h3>
              <p>Try adjusting or clearing the filters</p>
              <button className="btn btn-outline" onClick={() => { setFilterVeg(null); setMinPrice(''); setMaxPrice(''); setSortBy('default'); }}>
                Clear Filters
              </button>
            </div>
          ) : (
            categories.map(cat => (
              <div key={cat} id={`cat-${cat}`} className="menu-category-section">
                <h3 className="category-heading">{cat}</h3>
                {filteredMenu[cat].map(item => (
                  <MenuItemCard key={item.id} item={item} restaurantId={Number(id)} />
                ))}
              </div>
            ))
          )}
        </main>
      </div>

      {/* Sticky Cart Button */}
      {itemCount > 0 && cart?.restaurantId === Number(id) && (
        <div className="sticky-cart">
          <div className="sticky-cart-inner">
            <div className="sticky-cart-info">
              <span className="sticky-cart-count">{itemCount} item{itemCount > 1 ? 's' : ''}</span>
              <span className="sticky-cart-rest">from {restaurant.name}</span>
            </div>
            <button className="sticky-cart-btn" onClick={() => navigate('/cart')}>
              <ShoppingCart size={16}/> View Cart • ₹{Number(cartTotal).toFixed(0)}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
