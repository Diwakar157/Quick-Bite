import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8081';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// ── Request interceptor: attach JWT ──────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor: handle 401 ────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ═══════════════════════════════════════════════════
// AUTH APIs
// ═══════════════════════════════════════════════════
export const authAPI = {
  sendOtp:   (email, purpose = 'SIGNUP') => api.post('/api/auth/send-otp', { email, purpose }),
  verifyOtp: (email, otpCode, purpose = 'SIGNUP') => api.post('/api/auth/verify-otp', { email, otpCode, purpose }),
  signup:    (data) => api.post('/api/auth/signup', data),
  login:     (email, password) => api.post('/api/auth/login', { email, password }),
};

// ═══════════════════════════════════════════════════
// RESTAURANT APIs
// ═══════════════════════════════════════════════════
export const restaurantAPI = {
  getAll:   (params) => api.get('/api/restaurants', { params }),
  getById:  (id)     => api.get(`/api/restaurants/${id}`),
};

// ═══════════════════════════════════════════════════
// MENU APIs
// ═══════════════════════════════════════════════════
export const menuAPI = {
  getMenu:       (restaurantId, params) => api.get(`/api/menu/${restaurantId}`, { params }),
  getMenuGrouped:(restaurantId)         => api.get(`/api/menu/${restaurantId}/grouped`),
};

// ═══════════════════════════════════════════════════
// CART APIs
// ═══════════════════════════════════════════════════
export const cartAPI = {
  getCart:   ()    => api.get('/api/cart'),
  addItem:   (data)=> api.post('/api/cart/items', data),
  clearCart: ()    => api.delete('/api/cart'),
};

// ═══════════════════════════════════════════════════
// ORDER APIs
// ═══════════════════════════════════════════════════
export const orderAPI = {
  createOrder: (data)   => api.post('/api/orders', data),
  getMyOrders: ()       => api.get('/api/orders'),
  getOrder:    (id)     => api.get(`/api/orders/${id}`),
  updateStatus:(id, status) => api.put(`/api/orders/${id}/status`, null, { params: { status } }),
};

// ═══════════════════════════════════════════════════
// PAYMENT APIs
// ═══════════════════════════════════════════════════
export const paymentAPI = {
  createOrder: (orderId) => api.post(`/api/payment/create-order/${orderId}`),
  verify:      (data)    => api.post('/api/payment/verify', data),
};

// ═══════════════════════════════════════════════════
// RECOMMENDATION APIs
// ═══════════════════════════════════════════════════
export const recommendationAPI = {
  get: () => api.get('/api/recommendations'),
};

// ═══════════════════════════════════════════════════
// REVIEW APIs
// ═══════════════════════════════════════════════════
export const reviewAPI = {
  getReviews: (restaurantId) => api.get(`/api/reviews/${restaurantId}`),
  addReview:  (data)         => api.post('/api/reviews', data),
};

export default api;
