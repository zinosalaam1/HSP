# HSP E-Commerce Platform - Backend Implementation Guidelines

## Overview
This document provides comprehensive guidelines for implementing a production-ready backend for the HSP Photography E-Commerce Platform. The current application uses mock data and local state management. This guide will help you transition to a full-stack application with persistent data storage, authentication, and payment processing.

---

## Table of Contents
1. [Technology Stack Recommendations](#technology-stack-recommendations)
2. [Database Schema](#database-schema)
3. [API Endpoints](#api-endpoints)
4. [Authentication & Authorization](#authentication--authorization)
5. [File Storage & Media Management](#file-storage--media-management)
6. [Payment Processing](#payment-processing)
7. [Email Notifications](#email-notifications)
8. [Environment Variables](#environment-variables)
9. [Deployment Considerations](#deployment-considerations)

---

## Technology Stack Recommendations

### Option 1: Node.js + Express + PostgreSQL (Recommended)
```
Backend: Node.js with Express.js
Database: PostgreSQL
ORM: Prisma or Sequelize
Authentication: JWT + bcrypt
File Storage: AWS S3 or Cloudinary
Payment: Stripe
Email: SendGrid or AWS SES
```

### Option 2: Supabase (Fastest Setup)
```
Backend: Supabase (PostgreSQL + Auth + Storage + APIs)
Authentication: Built-in Supabase Auth
File Storage: Built-in Supabase Storage
Payment: Stripe (integrated separately)
Email: SendGrid or Resend
```

### Option 3: Firebase (Google Stack)
```
Backend: Firebase
Database: Firestore
Authentication: Firebase Auth
File Storage: Firebase Storage
Payment: Stripe + Firebase Functions
Email: SendGrid via Cloud Functions
```

---

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'customer', -- 'customer', 'admin'
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  last_login TIMESTAMP,
  is_active BOOLEAN DEFAULT true
);

-- Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

### Products Table
```sql
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  original_price DECIMAL(10, 2),
  type VARCHAR(50) NOT NULL, -- 'print', 'digital', 'service', 'preset', 'frame'
  category VARCHAR(50) NOT NULL, -- 'landscape', 'portrait', 'abstract', etc.
  orientation VARCHAR(50), -- 'landscape', 'portrait', 'square'
  image_url VARCHAR(500) NOT NULL,
  stock_quantity INTEGER DEFAULT 0,
  is_featured BOOLEAN DEFAULT false,
  is_bestseller BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_products_type ON products(type);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_featured ON products(is_featured);
CREATE INDEX idx_products_bestseller ON products(is_bestseller);
```

### Product Options Table (for sizes, formats, etc.)
```sql
CREATE TABLE product_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  option_type VARCHAR(50) NOT NULL, -- 'size', 'format', 'frame'
  option_value VARCHAR(100) NOT NULL,
  price_modifier DECIMAL(10, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_product_options_product_id ON product_options(product_id);
```

### Orders Table
```sql
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  order_number VARCHAR(50) UNIQUE NOT NULL,
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'processing', 'shipped', 'delivered', 'cancelled'
  subtotal DECIMAL(10, 2) NOT NULL,
  tax DECIMAL(10, 2) NOT NULL,
  shipping DECIMAL(10, 2) NOT NULL,
  total DECIMAL(10, 2) NOT NULL,
  
  -- Shipping Information
  shipping_name VARCHAR(255) NOT NULL,
  shipping_email VARCHAR(255) NOT NULL,
  shipping_phone VARCHAR(50),
  shipping_address TEXT NOT NULL,
  shipping_city VARCHAR(100) NOT NULL,
  shipping_state VARCHAR(100),
  shipping_zip VARCHAR(20) NOT NULL,
  shipping_country VARCHAR(100) NOT NULL,
  
  -- Payment Information
  payment_method VARCHAR(50), -- 'card', 'paypal'
  payment_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'paid', 'failed', 'refunded'
  payment_intent_id VARCHAR(255), -- Stripe Payment Intent ID
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_order_number ON orders(order_number);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
```

### Order Items Table
```sql
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  quantity INTEGER NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  
  -- Selected options (stored as JSON)
  selected_options JSONB,
  
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);
```

### Service Bookings Table
```sql
CREATE TABLE service_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  service_type VARCHAR(100) NOT NULL,
  preferred_date DATE,
  message TEXT,
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'confirmed', 'completed', 'cancelled'
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_service_bookings_status ON service_bookings(status);
CREATE INDEX idx_service_bookings_created_at ON service_bookings(created_at DESC);
```

### Cart Table (Optional - for persistent carts)
```sql
CREATE TABLE cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL,
  selected_options JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(user_id, product_id)
);

CREATE INDEX idx_cart_items_user_id ON cart_items(user_id);
```

### Reviews Table (Optional)
```sql
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id),
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  is_verified_purchase BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_reviews_product_id ON reviews(product_id);
CREATE INDEX idx_reviews_user_id ON reviews(user_id);
```

---

## API Endpoints

### Authentication Endpoints

#### POST /api/auth/register
Register a new user
```json
Request:
{
  "email": "user@example.com",
  "password": "securepassword",
  "name": "John Doe"
}

Response (201):
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "customer"
  },
  "token": "jwt_token_here"
}
```

#### POST /api/auth/login
Login existing user
```json
Request:
{
  "email": "user@example.com",
  "password": "securepassword"
}

Response (200):
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "customer"
  },
  "token": "jwt_token_here"
}
```

#### POST /api/auth/logout
Logout user (optional, mainly client-side)
```json
Response (200):
{
  "message": "Logged out successfully"
}
```

#### GET /api/auth/me
Get current user info (requires authentication)
```json
Headers: Authorization: Bearer {token}

Response (200):
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "John Doe",
  "role": "customer"
}
```

---

### Product Endpoints

#### GET /api/products
Get all products with filtering and pagination
```
Query Parameters:
- page: number (default: 1)
- limit: number (default: 20)
- type: string (optional)
- category: string (optional)
- orientation: string (optional)
- minPrice: number (optional)
- maxPrice: number (optional)
- featured: boolean (optional)
- bestseller: boolean (optional)
- search: string (optional)

Response (200):
{
  "products": [
    {
      "id": "uuid",
      "title": "Golden Hour Mountain",
      "description": "...",
      "price": 299,
      "image_url": "...",
      "type": "print",
      "category": "landscape",
      ...
    }
  ],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5
  }
}
```

#### GET /api/products/:id
Get single product details
```json
Response (200):
{
  "id": "uuid",
  "title": "Golden Hour Mountain",
  "description": "...",
  "price": 299,
  "image_url": "...",
  "type": "print",
  "category": "landscape",
  "options": [
    {
      "id": "uuid",
      "option_type": "size",
      "option_value": "12x18",
      "price_modifier": 0
    }
  ]
}
```

#### POST /api/products (Admin only)
Create new product
```json
Headers: Authorization: Bearer {admin_token}

Request:
{
  "title": "New Product",
  "description": "Description",
  "price": 299,
  "type": "print",
  "category": "landscape",
  "orientation": "landscape",
  "image_url": "https://...",
  "stock_quantity": 10,
  "is_featured": false
}

Response (201):
{
  "id": "uuid",
  "title": "New Product",
  ...
}
```

#### PUT /api/products/:id (Admin only)
Update product
```json
Headers: Authorization: Bearer {admin_token}

Request:
{
  "title": "Updated Title",
  "price": 349
}

Response (200):
{
  "id": "uuid",
  "title": "Updated Title",
  ...
}
```

#### DELETE /api/products/:id (Admin only)
Delete product
```json
Headers: Authorization: Bearer {admin_token}

Response (200):
{
  "message": "Product deleted successfully"
}
```

---

### Order Endpoints

#### GET /api/orders (Authenticated)
Get user's orders
```json
Headers: Authorization: Bearer {token}

Response (200):
{
  "orders": [
    {
      "id": "uuid",
      "order_number": "HSP-1001",
      "status": "shipped",
      "total": 614.92,
      "created_at": "2026-02-01T10:00:00Z",
      "items": [
        {
          "product": {...},
          "quantity": 2,
          "price": 299
        }
      ]
    }
  ]
}
```

#### GET /api/orders/:id (Authenticated)
Get single order details
```json
Headers: Authorization: Bearer {token}

Response (200):
{
  "id": "uuid",
  "order_number": "HSP-1001",
  "status": "shipped",
  "subtotal": 598,
  "tax": 47.84,
  "shipping": 0,
  "total": 614.92,
  "shipping_address": {...},
  "items": [...],
  "created_at": "2026-02-01T10:00:00Z"
}
```

#### POST /api/orders
Create new order
```json
Headers: Authorization: Bearer {token} (optional for guest checkout)

Request:
{
  "items": [
    {
      "product_id": "uuid",
      "quantity": 2,
      "selected_options": {
        "size": "12x18",
        "frame": "black"
      }
    }
  ],
  "shipping": {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "address": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zip": "10001",
    "country": "United States"
  },
  "payment_method": "card"
}

Response (201):
{
  "order": {
    "id": "uuid",
    "order_number": "HSP-1001",
    "client_secret": "stripe_payment_intent_secret",
    ...
  }
}
```

#### PUT /api/orders/:id/status (Admin only)
Update order status
```json
Headers: Authorization: Bearer {admin_token}

Request:
{
  "status": "shipped"
}

Response (200):
{
  "id": "uuid",
  "status": "shipped",
  ...
}
```

---

### Service Booking Endpoints

#### POST /api/bookings
Create service booking
```json
Request:
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "service_type": "portrait",
  "preferred_date": "2026-03-15",
  "message": "Looking for a professional portrait session..."
}

Response (201):
{
  "id": "uuid",
  "status": "pending",
  "message": "Booking request submitted successfully"
}
```

#### GET /api/bookings (Admin only)
Get all service bookings
```json
Headers: Authorization: Bearer {admin_token}

Response (200):
{
  "bookings": [
    {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "service_type": "portrait",
      "status": "pending",
      "created_at": "2026-02-01T10:00:00Z"
    }
  ]
}
```

---

### Cart Endpoints (Optional)

#### GET /api/cart (Authenticated)
Get user's cart
```json
Headers: Authorization: Bearer {token}

Response (200):
{
  "items": [
    {
      "id": "uuid",
      "product": {...},
      "quantity": 2,
      "selected_options": {...}
    }
  ]
}
```

#### POST /api/cart (Authenticated)
Add item to cart
```json
Headers: Authorization: Bearer {token}

Request:
{
  "product_id": "uuid",
  "quantity": 1,
  "selected_options": {
    "size": "12x18"
  }
}

Response (201):
{
  "message": "Item added to cart"
}
```

#### PUT /api/cart/:item_id (Authenticated)
Update cart item
```json
Headers: Authorization: Bearer {token}

Request:
{
  "quantity": 3
}

Response (200):
{
  "message": "Cart updated"
}
```

#### DELETE /api/cart/:item_id (Authenticated)
Remove item from cart
```json
Headers: Authorization: Bearer {token}

Response (200):
{
  "message": "Item removed from cart"
}
```

---

### Admin Analytics Endpoints

#### GET /api/admin/analytics (Admin only)
Get dashboard analytics
```json
Headers: Authorization: Bearer {admin_token}

Response (200):
{
  "revenue": {
    "today": 1245.50,
    "thisMonth": 45678.90,
    "thisYear": 234567.89
  },
  "orders": {
    "total": 1234,
    "pending": 5,
    "processing": 12,
    "shipped": 8
  },
  "products": {
    "total": 45,
    "lowStock": 3
  },
  "customers": {
    "total": 567,
    "newThisMonth": 23
  },
  "topProducts": [...]
}
```

---

## Authentication & Authorization

### JWT Implementation

#### Token Generation (Node.js example)
```javascript
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

// Registration
async function register(email, password, name) {
  const hashedPassword = await bcrypt.hash(password, 10);
  
  const user = await db.users.create({
    email,
    password_hash: hashedPassword,
    name,
    role: 'customer'
  });
  
  const token = jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
  
  return { user, token };
}

// Login
async function login(email, password) {
  const user = await db.users.findOne({ where: { email } });
  
  if (!user) {
    throw new Error('User not found');
  }
  
  const validPassword = await bcrypt.compare(password, user.password_hash);
  
  if (!validPassword) {
    throw new Error('Invalid password');
  }
  
  const token = jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
  
  return { user, token };
}
```

#### Middleware for Protected Routes
```javascript
function authenticate(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

// Usage
app.get('/api/orders', authenticate, getOrders);
app.post('/api/products', authenticate, requireAdmin, createProduct);
```

---

## File Storage & Media Management

### Option 1: AWS S3
```javascript
const AWS = require('aws-sdk');
const multer = require('multer');
const multerS3 = require('multer-s3');

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION
});

const upload = multer({
  storage: multerS3({
    s3: s3,
    bucket: process.env.AWS_BUCKET_NAME,
    acl: 'public-read',
    metadata: function (req, file, cb) {
      cb(null, { fieldName: file.fieldname });
    },
    key: function (req, file, cb) {
      const uniqueName = `products/${Date.now()}-${file.originalname}`;
      cb(null, uniqueName);
    }
  }),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: function (req, file, cb) {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only images are allowed'));
    }
  }
});

// Upload endpoint
app.post('/api/upload', authenticate, requireAdmin, upload.single('image'), (req, res) => {
  res.json({ url: req.file.location });
});
```

### Option 2: Cloudinary
```javascript
const cloudinary = require('cloudinary').v2;
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'hsp-products',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 1920, height: 1080, crop: 'limit' }]
  }
});

const upload = multer({ storage: storage });

app.post('/api/upload', authenticate, requireAdmin, upload.single('image'), (req, res) => {
  res.json({ url: req.file.path });
});
```

---

## Payment Processing

### Stripe Integration

#### Setup
```bash
npm install stripe
```

#### Backend Implementation
```javascript
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Create payment intent
app.post('/api/create-payment-intent', authenticate, async (req, res) => {
  const { amount, orderId } = req.body;
  
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: 'usd',
      metadata: {
        orderId: orderId,
        userId: req.user.userId
      }
    });
    
    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Webhook to handle payment confirmation
app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  
  try {
    const event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
    
    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object;
      
      // Update order status
      await db.orders.update({
        where: { id: paymentIntent.metadata.orderId },
        data: {
          payment_status: 'paid',
          status: 'processing',
          payment_intent_id: paymentIntent.id
        }
      });
      
      // Send confirmation email
      // ...
    }
    
    res.json({ received: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});
```

#### Frontend Update (Stripe Elements)
```bash
npm install @stripe/stripe-js @stripe/react-stripe-js
```

---

## Email Notifications

### SendGrid Implementation
```javascript
const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

async function sendOrderConfirmation(order) {
  const msg = {
    to: order.shipping_email,
    from: 'orders@hsp.com',
    subject: `Order Confirmation - ${order.order_number}`,
    html: `
      <h1>Thank you for your order!</h1>
      <p>Order Number: ${order.order_number}</p>
      <p>Total: $${order.total}</p>
      <p>We'll send you a shipping confirmation once your order ships.</p>
    `
  };
  
  await sgMail.send(msg);
}

async function sendServiceBookingConfirmation(booking) {
  const msg = {
    to: booking.email,
    from: 'bookings@hsp.com',
    subject: 'Service Booking Confirmation',
    html: `
      <h1>Your booking request has been received!</h1>
      <p>Service: ${booking.service_type}</p>
      <p>Preferred Date: ${booking.preferred_date}</p>
      <p>We'll contact you within 24 hours to confirm your booking.</p>
    `
  };
  
  await sgMail.send(msg);
}
```

---

## Environment Variables

Create a `.env` file:
```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/hsp_db

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# AWS S3 (if using)
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=us-east-1
AWS_BUCKET_NAME=hsp-products

# Cloudinary (if using)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# SendGrid
SENDGRID_API_KEY=SG.your-api-key

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173

# Environment
NODE_ENV=development
PORT=3000
```

---

## Deployment Considerations

### Backend Deployment Options

#### Option 1: Railway (Recommended for quick deployment)
- Easy setup with PostgreSQL
- Automatic deployments from GitHub
- Built-in environment variables
- Affordable pricing

#### Option 2: Render
- Free tier available
- PostgreSQL included
- Automatic HTTPS
- Easy GitHub integration

#### Option 3: AWS (Production-ready)
- EC2 for backend
- RDS for PostgreSQL
- S3 for file storage
- CloudFront for CDN
- More complex but highly scalable

### CORS Configuration
```javascript
const cors = require('cors');

app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}));
```

### Security Best Practices
1. Use HTTPS in production
2. Implement rate limiting
3. Validate all inputs
4. Use parameterized queries (prevent SQL injection)
5. Hash passwords with bcrypt
6. Set secure HTTP headers (helmet.js)
7. Keep dependencies updated
8. Use environment variables for secrets
9. Implement proper error handling
10. Add request logging

### Example Rate Limiting
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

---

## Quick Start with Supabase

For the fastest implementation, use Supabase:

1. **Create Supabase Project**: https://supabase.com
2. **Run SQL Schema**: Copy the SQL schemas above
3. **Enable Authentication**: Configure in Supabase dashboard
4. **Enable Storage**: Create a bucket for product images
5. **Install Supabase Client**:
```bash
npm install @supabase/supabase-js
```

6. **Update Frontend Context**:
```javascript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
);

// Use in AuthContext, CartContext, etc.
```

---

## Testing the Backend

### Sample Test Cases
```javascript
// Example with Jest
describe('Authentication', () => {
  test('should register new user', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User'
      });
    
    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('token');
  });
  
  test('should not register duplicate email', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User'
      });
    
    expect(response.status).toBe(400);
  });
});
```

---

## Next Steps

1. Choose your technology stack
2. Set up database with provided schema
3. Implement authentication endpoints
4. Add product CRUD operations
5. Integrate Stripe for payments
6. Set up file storage
7. Implement order management
8. Add email notifications
9. Test thoroughly
10. Deploy to production

---

## Support & Resources

- **Stripe Documentation**: https://stripe.com/docs
- **Supabase Docs**: https://supabase.com/docs
- **PostgreSQL Docs**: https://www.postgresql.org/docs/
- **JWT Best Practices**: https://jwt.io/introduction
- **AWS S3 Guide**: https://docs.aws.amazon.com/s3/

---

**Remember**: Always test in development before deploying to production. Start with a simple implementation and add features incrementally.
