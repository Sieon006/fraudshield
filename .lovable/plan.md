
# AI-Driven Fraud Prevention System for Online Marketplaces

## Overview
A visually impressive full-stack marketplace with AI-powered fraud detection, real authentication, and role-based dashboards for Admin, Buyer, and Seller.

## 1. Authentication & Roles
- Signup/login with email & password via Lovable Cloud
- Role selection during registration (Buyer or Seller; Admin seeded manually)
- `user_roles` table with RLS policies using `has_role()` security definer function
- `profiles` table with name, avatar, role, trust_score, is_flagged, created_at
- Protected routes per role

## 2. Database Schema
- **profiles** — user details, trust score, flagged status
- **user_roles** — role assignments (admin, buyer, seller)
- **products** — title, description, price, images, category, seller_id, status, fraud_risk_score, is_flagged
- **transactions** — buyer_id, seller_id, product_id, amount, status (pending/completed/cancelled), fraud_risk_score
- **fraud_logs** — type, severity, description, user_id, product_id, transaction_id, resolved status
- **reviews** — reviewer_id, seller_id, product_id, rating, comment
- **notifications** — user_id, title, message, type, read status
- **activity_logs** — user_id, action, details, timestamp

## 3. Marketplace Module
- **Seller Panel**: Create/edit/delete listings with image upload (Supabase Storage), manage inventory, view sales & fraud alerts
- **Buyer Panel**: Browse/search products with filters (category, price range), product detail pages with seller info & reviews, purchase simulation with fraud scoring
- **Product cards** with visual fraud risk badges (green/yellow/red)

## 4. AI-Powered Fraud Detection (Core Feature)
- **Edge function** using Lovable AI (Gemini) for:
  - NLP analysis of product descriptions to detect fake/copied content
  - Anomaly scoring based on pricing patterns (abnormally low/high prices)
  - User behavior analysis (rapid listing creation, suspicious patterns)
- **Rule-based scoring layer** combined with AI:
  - New accounts with many listings → higher risk
  - Prices far below market average → flagged
  - Duplicate descriptions across sellers → detected
  - Rapid transaction patterns → suspicious
- **Fraud risk score** (0-100) displayed as Low/Medium/High with color coding
- **Real-time fraud alerts** stored in notifications table

## 5. Admin Dashboard
- **Overview**: Animated stats cards (total users, active listings, flagged items, fraud rate trend)
- **Charts**: Fraud trends over time, risk distribution pie chart, transactions by status (using Recharts)
- **User Management**: View all users, flag/block/approve, see trust scores
- **Fraud Monitor**: Table of flagged activities with details, approve or escalate actions
- **Transaction Log**: All transactions with fraud scores, filterable by risk level

## 6. Notification System
- In-app notification bell with badge count
- Toast notifications for real-time alerts
- Notification center panel with mark-as-read functionality
- Types: fraud_alert, transaction_update, account_warning, system_message

## 7. UI/UX Design
- **Dark/light mode** toggle
- **Glassmorphism** cards and modern gradients for visual impact
- **Animated dashboard** with counter animations and chart transitions
- **Responsive** mobile-first design with sidebar navigation
- **Color-coded fraud indicators** throughout (green=safe, yellow=caution, red=danger)
- Separate navigation flows for each role with role-specific sidebar items

## 8. Additional Features
- **Review & Rating System**: Star ratings with comments on sellers/products
- **Payment Simulation**: Fake checkout flow with fraud check before "payment"
- **Activity Logs**: Timestamped log of all user actions viewable by admins
- **Search & Filters**: Full-text search on products, category/price/risk filters

## 9. Security
- Row-Level Security on all tables
- Input validation with Zod on all forms
- JWT verification in edge functions
- Secure role checking via `has_role()` function (no client-side role storage)

## Pages to Build
1. **Landing/Home** — hero section with marketplace overview
2. **Auth** — Login & Register with role selection
3. **Buyer Dashboard** — browse, search, purchase products
4. **Seller Dashboard** — manage listings, view sales stats
5. **Admin Dashboard** — analytics, user management, fraud monitoring
6. **Product Detail** — full product view with reviews and fraud badge
7. **Notifications** — notification center
8. **Profile** — user profile and settings
