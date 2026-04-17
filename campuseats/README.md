# 🍽️ CampusEats — Smart Campus Food Ordering Platform

A full-stack production-grade food ordering platform for college campuses.  
Built with React, Node.js, Express, MongoDB, and Socket.io.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

---

## 📁 Project Structure

```
campuseats/
├── backend/          # Node.js + Express API
│   ├── src/
│   │   ├── models/       # MongoDB schemas
│   │   ├── controllers/  # Business logic
│   │   ├── routes/       # API routes
│   │   ├── middleware/   # Auth, error handlers
│   │   └── utils/        # JWT, seeder
│   └── package.json
└── frontend/         # React SPA
    ├── src/
    │   ├── pages/        # All page components
    │   ├── components/   # Reusable UI
    │   ├── store/        # Zustand stores
    │   ├── utils/        # Axios config
    │   └── styles/       # Global CSS
    └── package.json
```

---

## ⚙️ Backend Setup

```bash
cd backend
npm install

# Edit .env (already pre-configured for local dev)
# MONGODB_URI=mongodb://localhost:27017/campuseats
# JWT_SECRET=campuseats_super_secret_jwt_key_2024

npm run dev        # Development (nodemon)
npm start          # Production
```

Server runs on **http://localhost:5000**

**Auto-seeded accounts on first run:**
| Role    | Email                         | Password     |
|---------|-------------------------------|--------------|
| Admin   | admin@campuseats.com          | Admin@123    |
| Student | student@campuseats.com        | Student@123  |
| Vendor  | raj@campuseats.com            | Vendor@123   |
| Vendor  | biryani@campuseats.com        | Vendor@123   |
| Vendor  | dragon@campuseats.com         | Vendor@123   |

---

## 🎨 Frontend Setup

```bash
cd frontend
npm install

# Edit .env
# REACT_APP_API_URL=http://localhost:5000/api
# REACT_APP_SOCKET_URL=http://localhost:5000

npm start          # Development server on :3000
npm run build      # Production build
```

---

## 🌐 API Reference

### Auth
```
POST /api/auth/register     Register new user
POST /api/auth/login        Login
POST /api/auth/refresh      Refresh access token
GET  /api/auth/me           Get current user
POST /api/auth/send-otp     Send OTP to phone
POST /api/auth/verify-otp   Verify OTP login
POST /api/auth/logout       Logout
```

### Vendors
```
GET    /api/vendors           List all approved vendors
GET    /api/vendors/:id       Get vendor detail
GET    /api/vendors/my-profile        Vendor's own profile
POST   /api/vendors/register  Create vendor profile
PUT    /api/vendors/my-profile Update vendor profile
PUT    /api/vendors/toggle-status  Open/Close shop
GET    /api/vendors/analytics  Vendor analytics
```

### Products
```
GET    /api/products          List products (filter: vendorId, category, search)
GET    /api/products/:id      Get product
POST   /api/products          Create product (vendor only)
PUT    /api/products/:id      Update product
DELETE /api/products/:id      Delete product
PUT    /api/products/:id/toggle  Toggle availability
```

### Orders
```
POST  /api/orders                    Place order
GET   /api/orders/my-orders          Student's orders
GET   /api/orders/vendor-orders      Vendor's orders
PUT   /api/orders/:id/status         Update status (vendor)
PUT   /api/orders/:id/cancel         Cancel order (student)
POST  /api/orders/:id/rate           Rate order
POST  /api/orders/initiate-payment   Mock payment init
POST  /api/orders/verify-payment     Mock payment verify
```

### Admin
```
GET  /api/admin/dashboard          Dashboard stats
GET  /api/admin/users              All users
PUT  /api/admin/users/:id/toggle   Block/unblock user
GET  /api/admin/vendors/pending    Pending approvals
PUT  /api/admin/vendors/:id/approve  Approve/reject
GET  /api/admin/orders             All orders
POST /api/admin/notifications/send  Push notification
GET  /api/admin/revenue-report     Revenue report
```

---

## 🔌 Real-time Events (Socket.io)

```javascript
// Client emits:
socket.emit('join_order', orderId)      // Track specific order
socket.emit('join_vendor', vendorId)    // Vendor receives orders
socket.emit('join_admin')               // Admin live stats

// Server emits:
socket.emit('new_order', { order })           // New order → vendor
socket.emit('order_updated', { status })       // Status change → student
socket.emit('order_cancelled', { orderId })    // Cancellation → vendor
```

---

## 🗄️ Database Models

- **User** — Students, Vendors, Admins
- **Vendor** — Shop profiles, analytics, approval status
- **Product** — Menu items with images, pricing, variants
- **Order** — Full order lifecycle with timeline
- **Category** — Food categories with icons
- **Coupon** — Discount codes (percentage/fixed)
- **WalletTransaction** — Credit/debit history
- **Review** — Ratings and comments
- **Notification** — In-app notifications
- **Banner** — Homepage promotional banners

---

## 💳 Payment (Mock)

Currently uses a **simulated payment gateway** that mimics Razorpay's API structure.

To integrate real Razorpay:
1. Add `razorpay` package: `npm install razorpay`
2. Set env: `RAZORPAY_KEY_ID=` and `RAZORPAY_KEY_SECRET=`
3. Replace `initiatePayment` in `orderController.js` with real Razorpay order creation
4. Replace `verifyPayment` with HMAC signature verification

---

## 🚢 Deployment

### Backend → Render / Railway
```bash
# Set environment variables in dashboard:
MONGODB_URI=mongodb+srv://...@cluster.mongodb.net/campuseats
JWT_SECRET=your_production_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
NODE_ENV=production
FRONTEND_URL=https://your-frontend.vercel.app
PORT=5000
```

### Frontend → Vercel
```bash
npm run build
# Or connect GitHub repo to Vercel
# Set env: REACT_APP_API_URL=https://your-backend.render.com/api
```

### Database → MongoDB Atlas
1. Create free cluster at mongodb.com/atlas
2. Whitelist IPs (0.0.0.0/0 for all)
3. Create DB user and copy connection string

---

## 🔐 Security Features

- JWT access + refresh token rotation
- bcrypt password hashing (12 rounds)
- Helmet.js security headers
- Rate limiting (200 req/15min)
- CORS with origin whitelist
- Role-based access control (student/vendor/admin)
- Input validation via express-validator
- NoSQL injection prevention via Mongoose

---

## 🧪 Demo Credentials

| Role    | Email                     | Password     | Features |
|---------|---------------------------|--------------|----------|
| Student | student@campuseats.com    | Student@123  | Browse, order, track, wallet (₹200) |
| Vendor  | raj@campuseats.com        | Vendor@123   | Accept orders, manage menu |
| Vendor  | biryani@campuseats.com    | Vendor@123   | North Indian stall |
| Admin   | admin@campuseats.com      | Admin@123    | Full control panel |

---

## 📦 Tech Stack

| Layer       | Tech                                    |
|-------------|-----------------------------------------|
| Frontend    | React 18, React Router 6, Zustand       |
| Styling     | Pure CSS with CSS Variables, Sora font  |
| API Client  | Axios with interceptors                 |
| Real-time   | Socket.io client                        |
| Backend     | Node.js, Express.js                     |
| Database    | MongoDB + Mongoose                      |
| Auth        | JWT + Refresh tokens                    |
| Real-time   | Socket.io                               |
| Security    | Helmet, bcryptjs, rate-limit            |
| Payments    | Mock (Razorpay-ready)                   |

---

## 🗓️ Development Timeline

| Days  | Module                              |
|-------|-------------------------------------|
| 1-2   | Backend setup + Auth + Models       |
| 3-4   | Vendor + Product APIs               |
| 5-6   | Order flow + Payment mock           |
| 7-8   | Frontend: Landing + Auth + Home     |
| 9-10  | Student: Cart + Checkout + Orders   |
| 11-12 | Vendor Dashboard + Real-time        |
| 13-14 | Admin Dashboard + Analytics         |
| 15    | Polish + Deploy + Testing           |

---

## 📞 Support

**Prepared for:** Barath — Software Development Engineer  
**Project:** College Final Year Major Project  
**Email:** support@campuseats.com

> CampusEats is startup-ready and can scale to 100+ colleges across India. 🚀
