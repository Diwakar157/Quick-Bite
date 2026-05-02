import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Leaf, X } from 'lucide-react';
import { restaurantAPI } from '../api';
import RestaurantCard from '../components/RestaurantCard';
import './RestaurantsPage.css';

const SORT_OPTIONS = [
  { value: 'rating',     label: '⭐ Rating: High to Low' },
  { value: 'price_asc',  label: '💰 Price: Low to High' },
  { value: 'price_desc', label: '💎 Price: High to Low' },
  { value: 'delivery_time', label: '⚡ Delivery Time' },
];

export default function RestaurantsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState(searchParams.get('search') || '');
  const [sortBy, setSortBy]           = useState('rating');
  const [vegOnly, setVegOnly]         = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search)  params.search  = search;
      if (sortBy)  params.sortBy  = sortBy;
      if (vegOnly) params.vegOnly = true;
      const { data } = await restaurantAPI.getAll(params);
      setRestaurants(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, sortBy, vegOnly]);

  useEffect(() => { load(); }, [load]);

  const handleSearch = (e) => {
    e.preventDefault();
    load();
  };

  const clearSearch = () => {
    setSearch('');
    setSearchParams({});
  };

  return (
    <div className="restaurants-page page">
      <div className="restaurants-header">
        <div className="container">
          <h1 className="restaurants-heading">Restaurants near you</h1>

          {/* Search + Filter bar */}
          <div className="filter-bar">
            <form className="restaurants-search" onSubmit={handleSearch}>
              <Search size={16} className="rs-icon" />
              <input
                className="rs-input"
                placeholder="Search restaurants, cuisines..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && (
                <button type="button" className="rs-clear" onClick={clearSearch}>
                  <X size={14} />
                </button>
              )}
            </form>

            <div className="filter-controls">
              {/* Veg toggle */}
              <button
                className={`filter-toggle ${vegOnly ? 'active' : ''}`}
                onClick={() => setVegOnly(!vegOnly)}
              >
                <Leaf size={14} />
                Veg Only
              </button>

              {/* Sort */}
              <select
                className="sort-select"
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
              >
                {SORT_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Active filters */}
          <div className="active-filters">
            {vegOnly && (
              <span className="active-filter-tag">
                🌿 Veg Only <button onClick={() => setVegOnly(false)}><X size={10}/></button>
              </span>
            )}
            {search && (
              <span className="active-filter-tag">
                🔍 "{search}" <button onClick={clearSearch}><X size={10}/></button>
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 24, paddingBottom: 48 }}>
        {loading ? (
          <div className="rest-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 300, borderRadius: 12 }} />
            ))}
          </div>
        ) : restaurants.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🍽️</div>
            <h3>No restaurants found</h3>
            <p>Try adjusting your search or removing filters</p>
            <button className="btn btn-primary" onClick={() => { setSearch(''); setVegOnly(false); }}>
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <p className="results-count">
              Showing <strong>{restaurants.length}</strong> restaurant{restaurants.length !== 1 ? 's' : ''}
              {search && ` for "${search}"`}
            </p>
            <div className="rest-grid">
              {restaurants.map(r => (
                <RestaurantCard key={r.id} restaurant={r} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
