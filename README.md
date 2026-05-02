# 🛵 QuickBite — Full-Stack Food Delivery System

A production-ready, Swiggy-inspired food delivery platform built with **React + Spring Boot + MySQL**.

---

## 🏗️ Tech Stack

| Layer       | Technology                            |
|-------------|---------------------------------------|
| Frontend    | React 18, React Router 6, Axios       |
| Backend     | Java 17, Spring Boot 3.2, Hibernate   |
| Database    | MySQL 8                               |
| Auth        | JWT + Email OTP (BCrypt)              |
| Payment     | Razorpay                              |
| Email       | Spring Mail (Gmail SMTP)              |

---

## 📁 Project Structure

```
swiggy-clone/
├── backend/                    # Spring Boot application
│   ├── pom.xml
│   └── src/main/java/com/fooddelivery/
│       ├── entity/             # JPA entities (User, Restaurant, Order…)
│       ├── repository/         # Spring Data JPA repositories
│       ├── service/            # Business logic
│       ├── controller/         # REST controllers
│       ├── security/           # JWT filter, UserDetailsService
│       ├── config/             # SecurityConfig, CORS, Razorpay
│       ├── dto/                # Request/Response DTOs
│       └── exception/          # Global exception handler
├── frontend/                   # React application
│   ├── src/
│   │   ├── api/                # Axios API layer
│   │   ├── context/            # AuthContext, CartContext
│   │   ├── components/         # Navbar, RestaurantCard, MenuItemCard
│   │   ├── pages/              # All page components
│   │   └── styles/             # Global CSS
│   └── public/
└── database/
    └── schema.sql              # Full MySQL schema with sample data
```

---

## ⚙️ Setup Instructions

### Prerequisites

- Java 17+
- Node.js 18+
- MySQL 8+
- Maven 3.8+
- Gmail account (for OTP emails)
- Razorpay account (for payments)

---

### 1. Database Setup

```sql
mysql -u root -p
source /path/to/swiggy-clone/database/schema.sql
```

---

### 2. Backend Setup

#### Edit `backend/src/main/resources/application.properties`

```properties
# MySQL
spring.datasource.url=jdbc:mysql://localhost:3306/food_delivery_db
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD

# JWT Secret (min 64 chars)
app.jwt.secret=your_64_character_secret_key_here_make_it_very_long_for_security

# Email (Gmail App Password)
spring.mail.username=your_email@gmail.com
spring.mail.password=your_16_char_app_password

# Razorpay
razorpay.key.id=rzp_test_xxxxxxxxxxxx
razorpay.key.secret=your_razorpay_secret
```

#### Gmail App Password Setup
1. Go to Google Account → Security → 2-Step Verification → App Passwords
2. Create a new app password for "Mail"
3. Use the 16-character password in application.properties

#### Razorpay Setup
1. Sign up at https://razorpay.com
2. Go to Settings → API Keys → Generate Test Key
3. Copy Key ID and Key Secret

#### Run Backend

```bash
cd backend
mvn clean install -DskipTests
mvn spring-boot:run
```

Backend starts at: http://localhost:8080

---

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend starts at: http://localhost:3000

---

## 🔑 Demo Accounts

All demo accounts use password: **`password123`**

| Role              | Email                        |
|-------------------|------------------------------|
| Customer          | john@example.com             |
| Restaurant Owner  | owner@pizzahut.com           |
| Admin             | admin@fooddelivery.com       |
| Delivery Partner  | rider@fooddelivery.com       |

---

## 🌐 REST API Reference

### Auth
| Method | Endpoint                  | Description       |
|--------|---------------------------|-------------------|
| POST   | /api/auth/send-otp        | Send OTP          |
| POST   | /api/auth/verify-otp      | Verify OTP        |
| POST   | /api/auth/signup          | Register user     |
| POST   | /api/auth/login           | Login user        |

### Restaurants
| Method | Endpoint                          | Description                    |
|--------|-----------------------------------|--------------------------------|
| GET    | /api/restaurants                  | List all (sorted by rating)    |
| GET    | /api/restaurants?search=pizza     | Search restaurants             |
| GET    | /api/restaurants?vegOnly=true     | Veg filter                     |
| GET    | /api/restaurants?sortBy=price_asc | Sort by price                  |
| GET    | /api/restaurants/{id}             | Get single restaurant          |

### Menu
| Method | Endpoint                              | Description                 |
|--------|---------------------------------------|-----------------------------|
| GET    | /api/menu/{restaurantId}              | Get menu                    |
| GET    | /api/menu/{id}?isVeg=true             | Veg filter                  |
| GET    | /api/menu/{id}?minPrice=100&maxPrice=300 | Price range filter       |
| GET    | /api/menu/{id}/grouped                | Grouped by category         |

### Orders (Auth required)
| Method | Endpoint                     | Description          |
|--------|------------------------------|----------------------|
| POST   | /api/orders                  | Create order         |
| GET    | /api/orders                  | My orders            |
| GET    | /api/orders/{id}             | Single order         |
| PUT    | /api/orders/{id}/status      | Update status (owner)|

### Payment (Auth required)
| Method | Endpoint                          | Description           |
|--------|-----------------------------------|-----------------------|
| POST   | /api/payment/create-order/{id}    | Init Razorpay order   |
| POST   | /api/payment/verify               | Verify signature      |

### Cart (Auth required)
| Method | Endpoint          | Description       |
|--------|-------------------|-------------------|
| GET    | /api/cart         | View cart         |
| POST   | /api/cart/items   | Add/update item   |
| DELETE | /api/cart         | Clear cart        |

### Recommendations (Auth required)
| Method | Endpoint               | Description            |
|--------|------------------------|------------------------|
| GET    | /api/recommendations   | Personalized + popular |

---

## 💳 Payment Flow

1. Customer places order → Status: `PAYMENT_PENDING`
2. `POST /api/payment/create-order/{id}` → Get Razorpay order ID
3. Frontend opens Razorpay checkout modal
4. On success → `POST /api/payment/verify` with signature
5. Backend verifies HMAC-SHA256 signature
6. Order status updated → `PAID`

---

## 📊 Order Status Flow

```
CREATED → PAYMENT_PENDING → PAID → ACCEPTED → PREPARING → OUT_FOR_DELIVERY → DELIVERED
                              ↘ CANCELLED → REFUNDED
```

---

## 🎨 UI Features

- ✅ Swiggy-inspired White + Orange theme
- ✅ Responsive (mobile + desktop)
- ✅ Restaurant listing with rating, delivery time, cuisine
- ✅ Veg / Non-veg filter with toggle
- ✅ Price range filter
- ✅ Sort by rating, price, delivery time
- ✅ Menu grouped by category
- ✅ Sticky cart button on menu page
- ✅ Multi-step checkout with address
- ✅ Razorpay payment integration
- ✅ Order tracking with live status simulation
- ✅ Recommendation section (personalized + popular)
- ✅ Admin dashboard with analytics

---

## 🔒 Security

- JWT tokens (HS512) with 24-hour expiry
- OTPs hashed with BCrypt before storage
- OTPs expire after 5 minutes
- Razorpay signature verified with HMAC-SHA256
- Role-based endpoint authorization
- CORS configured for frontend origin

---

## 🧪 Testing with Postman

Import these example requests:

```json
// Login
POST http://localhost:8080/api/auth/login
{
  "email": "john@example.com",
  "password": "password123"
}

// Get restaurants (public)
GET http://localhost:8080/api/restaurants

// Add to cart (Bearer token required)
POST http://localhost:8080/api/cart/items
Authorization: Bearer <token>
{
  "menuItemId": 1,
  "restaurantId": 1,
  "quantity": 2
}
```

---

## 📝 Notes

- Razorpay test mode doesn't charge real money
- Use test card: `4111 1111 1111 1111`, any future date, any CVV
- OTP emails require a valid Gmail App Password
- Set `spring.jpa.hibernate.ddl-auto=create` on first run, then switch to `update`

---

Built with ❤️ — QuickBite Food Delivery System
