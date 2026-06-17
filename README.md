# 🥗 Bowlistry — Full-Stack Food Delivery App (MERN + Supabase)

Production-ready food delivery app with:
- **Supabase Auth** — Email OTP + Google OAuth
- **MongoDB** — Orders, addresses, contact forms (all saved to DB)
- **Razorpay** — UPI / Cards / Net Banking payment gateway
- **Express** — REST API with JWT auth (Supabase JWT verified)
- **React 18** — Dashboard, cart, checkout, order tracking

---

## 📁 Project Structure

```
bowlistry-final/
├── client/                          ← React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── cart/CartPanel.jsx   ← Slide-in cart drawer
│   │   │   ├── layout/              ← Header, Footer, Loader
│   │   │   ├── menu/FoodCards.jsx   ← FoodCard + MenuCard
│   │   │   └── ui/                  ← OtpInput, ProtectedRoute
│   │   ├── context/
│   │   │   ├── AuthContext.jsx      ← Supabase auth state
│   │   │   ├── CartContext.jsx      ← Cart + localStorage
│   │   │   └── ToastContext.jsx     ← Global notifications
│   │   ├── lib/
│   │   │   ├── api.js               ← Fetch wrapper (uses Supabase JWT)
│   │   │   ├── supabase.js          ← Supabase client
│   │   │   └── razorpay.js          ← Razorpay popup helper
│   │   ├── pages/
│   │   │   ├── auth/                ← Login, Register, Callback, Reset
│   │   │   ├── dashboard/           ← Overview, Orders, Addresses, Settings
│   │   │   ├── Home, Menu, About, Contact
│   │   │   ├── Checkout.jsx         ← Loads saved addresses from MongoDB
│   │   │   └── OrderSuccess.jsx     ← Live order tracker
│   │   └── styles/global.css
│   └── .env
│
├── server/                          ← Express + MongoDB backend
│   ├── config/db.js                 ← MongoDB connection
│   ├── middleware/auth.js           ← Verifies Supabase JWT tokens
│   ├── models/
│   │   ├── User.js                  ← User + addresses schema
│   │   ├── Order.js                 ← Order schema (accepts Supabase UUID)
│   │   └── Contact.js               ← Contact form submissions
│   ├── routes/
│   │   ├── auth.js                  ← Profile + addresses CRUD in MongoDB
│   │   ├── orders.js                ← Razorpay create + verify + history
│   │   └── contact.js               ← Contact form → MongoDB
│   ├── services/emailService.js     ← Gmail OTP + order confirmation
│   ├── index.js
│   └── .env
│
├── SUPABASE_SCHEMA.sql              ← Paste into Supabase SQL Editor
└── README.md
```

---

## ⚡ Setup — Step by Step

### STEP 1 — Prerequisites
- Node.js 18+ (https://nodejs.org)
- MongoDB Atlas free account (https://cloud.mongodb.com)
- Supabase free account (https://supabase.com)
- Razorpay test account (https://razorpay.com)
- Gmail account (for sending emails)

---

### STEP 2 — Supabase Setup

1. **Create project** at https://supabase.com → New Project
2. **Run SQL schema**: Dashboard → SQL Editor → paste `SUPABASE_SCHEMA.sql` → Run
3. **Enable Email Auth**: Dashboard → Authentication → Providers → Email
   - Enable "Confirm email" = ON
   - Enable "Email OTP" = ON
4. **Enable Google Auth**: Dashboard → Authentication → Providers → Google
   - Add your Google OAuth Client ID + Secret (from Google Cloud Console)
5. **Set redirect URLs**: Dashboard → Authentication → URL Configuration
   - Site URL: `http://localhost:5173`
   - Redirect URLs: add `http://localhost:5173/auth/callback`
6. **Get your keys**: Dashboard → Settings → API
   - Copy **Project URL** → `VITE_SUPABASE_URL`
   - Copy **anon public** key → `VITE_SUPABASE_ANON_KEY`
   - Copy **JWT Secret** → `SUPABASE_JWT_SECRET` (in server/.env)

#### Google OAuth setup:
1. https://console.cloud.google.com → Create project
2. APIs & Services → Credentials → Create OAuth 2.0 Client ID
3. Authorized redirect URI: `https://YOUR_PROJECT.supabase.co/auth/v1/callback`
4. Copy Client ID + Secret → paste into Supabase → Google provider

---

### STEP 3 — MongoDB Atlas Setup

1. https://cloud.mongodb.com → Create free cluster
2. Database Access → Add user (note username + password)
3. Network Access → Add IP `0.0.0.0/0` (allow all, for dev)
4. Clusters → Connect → Drivers → copy connection string
5. Replace `<password>` with your DB password

---

### STEP 4 — Razorpay Setup

1. https://razorpay.com → Sign up → Dashboard
2. Settings → API Keys → Generate Test Key
3. Copy **Key ID** and **Key Secret**

---

### STEP 5 — Gmail App Password

1. Enable 2-Step Verification on your Google account
2. Google Account → Security → App Passwords
3. Create password for "Mail" → copy the 16-char password

---

### STEP 6 — Configure .env files

**server/.env** — fill in all values:
```env
PORT=5000
MONGODB_URI=mongodb+srv://USER:PASS@cluster.mongodb.net/bowlistry

JWT_SECRET=any_random_32_char_string_here
JWT_EXPIRES_IN=7d

# CRITICAL: Get from Supabase Dashboard → Settings → API → JWT Secret
SUPABASE_JWT_SECRET=your_supabase_jwt_secret

CLIENT_URL=http://localhost:5173

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@gmail.com
SMTP_PASS=your_16_char_app_password
FROM_NAME=Bowlistry
FROM_EMAIL=noreply@bowlistry.in

RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxx
RAZORPAY_KEY_SECRET=your_secret_here

NODE_ENV=development
```

**client/.env** — fill in:
```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_API_URL=http://localhost:5000/api
VITE_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxx
```

---

### STEP 7 — Install & Run

```bash
# Terminal 1 — Backend
cd server
npm install
npm run dev
# ✅ Server on http://localhost:5000
# ✅ MongoDB Connected

# Terminal 2 — Frontend
cd client
npm install
npm run dev
# ✅ App on http://localhost:5173
```

---

## 🔐 How Auth Works

### Registration flow:
1. User fills form → `supabase.auth.signUp()` called
2. Supabase sends 6-digit OTP to email
3. User enters OTP → `supabase.auth.verifyOtp()` called
4. On success: Supabase session created, profile row auto-created via DB trigger
5. Supabase JWT token stored in browser (managed by Supabase SDK)

### Every API call:
```
Frontend → api.js gets Supabase JWT → sends as Bearer token
Backend  → middleware/auth.js verifies JWT with SUPABASE_JWT_SECRET
         → extracts userId (sub field) → finds/creates MongoDB user
         → attaches req.userId and req.user to request
```

### Google OAuth flow:
1. Click "Continue with Google" → `supabase.auth.signInWithOAuth()`
2. Browser redirects to Google → user consents
3. Google redirects to `/auth/callback` via Supabase
4. `AuthCallback.jsx` detects session → upserts profile → redirects to `/`

---

## 💾 What Gets Saved to MongoDB

| Data | Where saved | Route |
|------|-------------|-------|
| Orders | MongoDB `orders` collection | `POST /api/orders/create-razorpay-order` |
| Payment info | MongoDB `orders.razorpayPaymentId` | `POST /api/orders/verify-payment` |
| Addresses | MongoDB `users.addresses` array | `POST /api/auth/addresses` |
| Contact forms | MongoDB `contacts` collection | `POST /api/contact` |
| User profile | MongoDB `users` + Supabase `profiles` | `PUT /api/auth/profile` |

---

## 💳 Payment Flow

```
1. User clicks "Pay ₹X" in Checkout
2. POST /api/orders/create-razorpay-order
   → Server creates Razorpay order
   → Saves pending order to MongoDB
3. Razorpay popup opens (UPI / Card / Net Banking)
4. User completes payment
5. POST /api/orders/verify-payment
   → Server verifies HMAC signature
   → Updates order: paymentStatus=paid, status=confirmed
   → Sends confirmation email via Gmail
6. User redirected to /order-success/:orderId
```

---

## 📋 API Reference

### Auth endpoints
| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| GET | /api/auth/me | ✅ | Get current user from MongoDB |
| PUT | /api/auth/profile | ✅ | Update name/phone |
| GET | /api/auth/addresses | ✅ | Get all saved addresses |
| POST | /api/auth/addresses | ✅ | Add new address → MongoDB |
| PUT | /api/auth/addresses/:id | ✅ | Update address |
| DELETE | /api/auth/addresses/:id | ✅ | Delete address |

### Order endpoints
| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| POST | /api/orders/create-razorpay-order | ✅ | Create order + Razorpay order |
| POST | /api/orders/verify-payment | ✅ | Verify payment signature |
| GET | /api/orders/my-orders | ✅ | Paginated order history |
| GET | /api/orders/:id | ✅ | Single order detail |
| POST | /api/orders/:id/cancel | ✅ | Cancel order |

### Other
| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| POST | /api/contact | ❌ | Save contact form to MongoDB |
| GET | /api/contact | ❌ | List all submissions (admin) |
| GET | /api/health | ❌ | Server health check |

---

## 🚀 Deploy to Production

### Frontend → Vercel
```bash
cd client
npx vercel --prod
# Add env vars in Vercel dashboard
# Update VITE_API_URL to your production server URL
```

### Backend → Railway
1. Push code to GitHub
2. Railway → New Project → Deploy from GitHub
3. Set root directory to `server`
4. Add all env vars from server/.env
5. Railway gives you a URL like `https://bowlistry.up.railway.app`

### Update CORS
In `server/.env`, change:
```env
CLIENT_URL=https://your-vercel-app.vercel.app
```

---

## 🐛 Common Issues

**"No token" error on checkout:**
→ Make sure `SUPABASE_JWT_SECRET` is set in `server/.env`
→ Get it from: Supabase Dashboard → Settings → API → JWT Secret

**Addresses not saving:**
→ Check server is running on port 5000
→ Check MongoDB URI is correct
→ Check browser console for API errors

**Contact form saving to terminal:**
→ Ensure MongoDB is connected (check server terminal for "MongoDB Connected")
→ Make sure `MONGODB_URI` is correct in `server/.env`

**Google login not working:**
→ Add `http://localhost:5173/auth/callback` to Supabase redirect URLs
→ Add Supabase callback URL to Google OAuth authorized redirects

**Razorpay popup not opening:**
→ Check `VITE_RAZORPAY_KEY_ID` starts with `rzp_test_`
→ Check `RAZORPAY_KEY_SECRET` is set in server/.env

---

Built with 💚 — Bowlistry Cloud Kitchen, Mumbai
