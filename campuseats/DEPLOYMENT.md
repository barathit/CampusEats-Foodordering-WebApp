# CampusEats — Production Checklist & Deployment Guide

## ✅ Pre-Launch Checklist

### Backend
- [ ] All environment variables set (no defaults in production)
- [ ] MongoDB Atlas cluster created and URI configured
- [ ] JWT secrets are cryptographically strong (32+ chars)
- [ ] CORS origin locked to frontend domain only
- [ ] Rate limiting tuned for expected traffic
- [ ] Error logging set up (e.g., Winston, Sentry)
- [ ] Health check endpoint returns 200
- [ ] Database indexes created (see models)
- [ ] Seed data removed / admin password changed

### Frontend
- [ ] API URL points to production backend
- [ ] Socket URL points to production backend
- [ ] All console.log statements removed
- [ ] Images optimized
- [ ] Lazy loading enabled for routes
- [ ] Error boundaries added

### Security
- [ ] Remove OTP logging from authController.js
- [ ] Change all demo passwords before going live
- [ ] Enable HTTPS everywhere
- [ ] Remove test coupons or restrict usage

---

## 🔧 Environment Variables

### Backend (.env)
```env
PORT=5000
NODE_ENV=production
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/campuseats
JWT_SECRET=<generate-64-char-random-string>
JWT_REFRESH_SECRET=<generate-64-char-random-string>
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d
FRONTEND_URL=https://campuseats.vercel.app
```

### Frontend (.env)
```env
REACT_APP_API_URL=https://campuseats-api.render.com/api
REACT_APP_SOCKET_URL=https://campuseats-api.render.com
```

---

## 🚀 Deployment Steps

### Step 1: MongoDB Atlas
1. Sign up at https://cloud.mongodb.com
2. Create free M0 cluster
3. Database Access → Add user (read/write)
4. Network Access → Add IP 0.0.0.0/0
5. Connect → Copy connection string

### Step 2: Deploy Backend to Render
1. Push code to GitHub
2. Go to render.com → New Web Service
3. Connect your GitHub repo
4. Build command: `cd backend && npm install`
5. Start command: `node src/server.js`
6. Add all environment variables
7. Deploy

### Step 3: Deploy Frontend to Vercel
1. Go to vercel.com → Import project
2. Set root directory: `frontend`
3. Build command: `npm run build`
4. Output directory: `build`
5. Add environment variables
6. Deploy

---

## 🔄 Adding Real Razorpay

```javascript
// backend/src/controllers/orderController.js
const Razorpay = require('razorpay');
const crypto = require('crypto');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Replace initiatePayment:
const initiatePayment = async (req, res) => {
  const { amount, orderId } = req.body;
  const order = await razorpay.orders.create({
    amount: amount * 100,
    currency: 'INR',
    receipt: orderId
  });
  res.json({ success: true, payment: { ...order, key: process.env.RAZORPAY_KEY_ID } });
};

// Replace verifyPayment:
const verifyPayment = async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;
  const sign = razorpay_order_id + '|' + razorpay_payment_id;
  const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(sign).digest('hex');
  if (expected !== razorpay_signature) return res.status(400).json({ error: 'Invalid signature' });
  // Update order...
};
```

---

## 📈 Scaling Roadmap

### Phase 1 (MVP — current)
- Single college deployment
- Manual vendor onboarding
- Basic analytics

### Phase 2
- Multi-college support
- Mobile app (React Native)
- Real SMS OTP (Twilio/MSG91)
- Firebase push notifications

### Phase 3
- Redis caching for products/vendors
- CDN for food images (Cloudinary)
- Advanced analytics dashboard
- Subscription meal plans

### Phase 4
- Hostel delivery module
- QR code pickup system
- Loyalty points program
- White-label for colleges
