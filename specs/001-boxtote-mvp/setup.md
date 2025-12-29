# BoxTote MVP - Setup & User Experience Guide

## External APIs & Services

### 1. Clerk (Authentication)
| Setting | Value |
|---------|-------|
| **Purpose** | User authentication & identity management |
| **Package** | `@clerk/nextjs` v6.36.5 |
| **Dashboard** | https://dashboard.clerk.com |

**Environment Variables:**
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
```

**What it provides:**
- Sign-in / Sign-up pages
- OAuth providers (Google, GitHub, etc.)
- User session management
- JWT tokens for Convex authentication

---

### 2. Convex (Backend & Database)
| Setting | Value |
|---------|-------|
| **Purpose** | Real-time database, serverless functions, file storage |
| **Package** | `convex` v1.31.2 |
| **Dashboard** | https://dashboard.convex.dev |

**Environment Variables:**
```env
CONVEX_DEPLOYMENT=dev:your-project-name
NEXT_PUBLIC_CONVEX_URL=https://your-project.convex.cloud
```

**Database Tables:**
| Table | Purpose |
|-------|---------|
| `products` | Product catalog (boxes, tote bags) |
| `productFields` | Dynamic configuration options per product |
| `cartItems` | User shopping cart items |
| `orders` | Completed orders with status history |
| `savedDesigns` | User-saved product configurations |
| `admins` | Admin user registry |
| `adminSettings` | Key-value configuration store |
| `processedEvents` | Webhook idempotency tracking |

---

### 3. Stripe (Payments)
| Setting | Value |
|---------|-------|
| **Purpose** | Payment processing, checkout, refunds |
| **Package** | `stripe` v20.1.0, `@stripe/stripe-js` v8.6.0 |
| **Dashboard** | https://dashboard.stripe.com |

**Environment Variables:**
```env
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

**Features Used:**
- Checkout Sessions (hosted payment page)
- Automatic tax calculation
- Promotion codes / Coupons
- Refunds API
- Webhook events (`checkout.session.completed`, `charge.refunded`)

---

### 4. Resend (Email)
| Setting | Value |
|---------|-------|
| **Purpose** | Transactional email delivery |
| **Package** | `resend` v6.6.0, `@react-email/components` v1.0.2 |
| **Dashboard** | https://resend.com/emails |

**Environment Variables:**
```env
RESEND_API_KEY=re_...
FROM_EMAIL=BoxTote <orders@yourdomain.com>
MANUFACTURER_EMAIL=manufacturer@example.com
DEFAULT_CUSTOMER_EMAIL=fallback@example.com
```

**Email Templates:**
| Template | Triggered When |
|----------|----------------|
| `order-placed.tsx` | Order created after payment |
| `order-accepted.tsx` | Admin accepts order |
| `order-sent.tsx` | Order sent to manufacturer |
| `order-delivered.tsx` | Order marked delivered |
| `order-cancelled.tsx` | Order cancelled with refund |
| `manufacturer-order.tsx` | Notification to manufacturer |

---

### 5. Fabric.js (Canvas Editor)
| Setting | Value |
|---------|-------|
| **Purpose** | Product customization image editor |
| **Package** | `fabric` v6.9.1 |

**Features:**
- Upload custom images
- Position, scale, rotate images on product
- Multiple image layers
- Front/back printing for tote bags

---

### 6. next-intl (Internationalization)
| Setting | Value |
|---------|-------|
| **Purpose** | Multi-language support (EN/ES) |
| **Package** | `next-intl` v4.6.1 |

**Supported Locales:**
- `en` - English (default)
- `es` - Spanish (URL prefix: `/es/...`)

---

## Complete Environment Variables

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

# Convex Backend
CONVEX_DEPLOYMENT=dev:your-project
NEXT_PUBLIC_CONVEX_URL=https://your-project.convex.cloud

# Stripe Payments
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Resend Email
RESEND_API_KEY=re_...
FROM_EMAIL=BoxTote <orders@yourdomain.com>
MANUFACTURER_EMAIL=manufacturer@example.com

# App Config
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## What You'll See: User Experience Walkthrough

### Homepage (`/`)

```
┌─────────────────────────────────────────────────────────┐
│  [Logo] BoxTote          Home  Products    [EN▾] [Cart] │
├─────────────────────────────────────────────────────────┤
│                                                         │
│         Custom Boxes & Tote Bags                        │
│   Design your perfect packaging with our customizer     │
│                                                         │
│   [Design Custom Boxes]    [Create Tote Bags]           │
│                                                         │
├─────────────────────────────────────────────────────────┤
│                    Why Choose BoxTote?                  │
│                                                         │
│   ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│   │ Premium  │  │   Full   │  │   Fast   │              │
│   │ Quality  │  │Customize │  │ Shipping │              │
│   └──────────┘  └──────────┘  └──────────┘              │
│                                                         │
├─────────────────────────────────────────────────────────┤
│  [Product]  [Product]  [Product]  [Product]             │
│   $10.00     $15.00     $12.00     $18.00               │
│  [Customize] [Customize] [Customize] [Customize]        │
└─────────────────────────────────────────────────────────┘
```

**What you see:**
- Hero section with call-to-action buttons
- Feature highlights (quality, customization, shipping)
- Featured products grid (4 columns on desktop)
- Language toggle (EN/ES) in header
- Sign In / Sign Up buttons (or user avatar if logged in)

---

### Products Page (`/products`)

```
┌─────────────────────────────────────────────────────────┐
│                      Our Products                       │
│                                                         │
│   [All] [Custom Boxes] [Tote Bags]    ← Filter tabs     │
│                                                         │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐        │
│  │  [img]  │ │  [img]  │ │  [img]  │ │  [img]  │        │
│  │ Box Pro │ │ Box Std │ │Tote Eco │ │Tote Pro │        │
│  │ $15.00  │ │ $10.00  │ │ $12.00  │ │ $18.00  │        │
│  │[Custom] │ │[Custom] │ │[Custom] │ │[Custom] │        │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘        │
│                                                         │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐        │
│  │  ...    │ │  ...    │ │  ...    │ │  ...    │        │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘        │
└─────────────────────────────────────────────────────────┘
```

**What you see:**
- Filter tabs: All / Custom Boxes / Tote Bags
- Product cards with image, name, price
- "Customize" button on each product
- Responsive grid (4 → 2 → 1 columns)

---

### Product Customization (`/products/[id]`)

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│  ┌─────────────────────┐  ┌─────────────────────────┐   │
│  │                     │  │  Custom Box Pro          │   │
│  │    [Live Preview]   │  │  Starting at $15.00      │   │
│  │                     │  │                          │   │
│  │   ┌─────────────┐   │  │  Size: ──────────────    │   │
│  │   │   Your      │   │  │  [Small] [Medium] [Lg]   │   │
│  │   │   Design    │   │  │                          │   │
│  │   │   Here      │   │  │  Color: ─────────────    │   │
│  │   └─────────────┘   │  │  [Kraft ▾]               │   │
│  │                     │  │                          │   │
│  │  [Upload Image]     │  │  Finish: ────────────    │   │
│  │                     │  │  [Matte] [Glossy]        │   │
│  └─────────────────────┘  │                          │   │
│                           │  Quantity: [1] [+] [-]   │   │
│                           │                          │   │
│                           │  ────────────────────    │   │
│                           │  Total: $17.50           │   │
│                           │                          │   │
│                           │  [Add to Cart]           │   │
│                           │  [Save Design]           │   │
│                           └─────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

**What you see:**
- Live preview panel with canvas editor
- Upload image button for customization
- Dynamic configuration fields (dropdowns, buttons, checkboxes)
- Real-time price updates as options change
- Quantity selector
- "Add to Cart" and "Save Design" buttons

---

### Shopping Cart (`/cart`)

```
┌─────────────────────────────────────────────────────────┐
│  Shopping Cart (2 items)                    [Clear All] │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────────────────────────────────────┐  ┌──────┐ │
│  │ [img] Custom Box Pro                     │  │Order │ │
│  │       Size: Medium, Color: Kraft         │  │      │ │
│  │       Qty: [2]  ×  $17.50 = $35.00       │  │Sub:  │ │
│  │                              [Remove]    │  │$53.00│ │
│  └──────────────────────────────────────────┘  │      │ │
│                                                │Tax:  │ │
│  ┌──────────────────────────────────────────┐  │ TBD  │ │
│  │ [img] Eco Tote Bag                       │  │      │ │
│  │       Size: Large, Print: Front Only     │  │──────│ │
│  │       Qty: [1]  ×  $18.00 = $18.00       │  │      │ │
│  │                              [Remove]    │  │Total:│ │
│  └──────────────────────────────────────────┘  │$53.00│ │
│                                                │      │ │
│  Discount Code: [________] [Apply]             │[Pay] │ │
│                                                └──────┘ │
│                                                         │
│  ← Continue Shopping                                    │
└─────────────────────────────────────────────────────────┘
```

**What you see:**
- List of cart items with product details
- Customization summary for each item
- Quantity adjusters with +/- buttons
- Remove button with undo toast
- Discount code input
- Order summary sidebar (sticky)
- "Proceed to Checkout" button

---

### Checkout (`/checkout`)

```
┌─────────────────────────────────────────────────────────┐
│                       Checkout                          │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Shipping Address              │  Order Summary         │
│  ─────────────────             │  ─────────────         │
│                                │                        │
│  Full Name                     │  Custom Box Pro ×2     │
│  [John Doe_____________]       │              $35.00    │
│                                │                        │
│  Address Line 1                │  Eco Tote Bag ×1       │
│  [123 Main Street______]       │              $18.00    │
│                                │                        │
│  Address Line 2 (Optional)     │  ──────────────────    │
│  [Apt 4B________________]      │  Subtotal:   $53.00    │
│                                │  Tax (est):   $4.24    │
│  City           State   ZIP    │  ──────────────────    │
│  [New York] [NY▾] [10001]      │  Total:      $57.24    │
│                                │                        │
│  Phone                         │                        │
│  [(555) 123-4567_______]       │  [Pay Now →]           │
│                                │                        │
│  Country: 🇺🇸 United States     │  Secure checkout       │
│                                │  powered by Stripe     │
└─────────────────────────────────────────────────────────┘
```

**What you see:**
- Shipping address form (US only)
- Form validation with error messages
- Order summary with all items
- Tax estimation (8%)
- "Pay Now" button → redirects to Stripe Checkout

---

### Stripe Checkout (External)

```
┌─────────────────────────────────────────────────────────┐
│  stripe                                                 │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  BoxTote                          Order Summary         │
│                                   ─────────────         │
│  Pay $57.24                       Custom Box Pro ×2     │
│                                   Eco Tote Bag ×1       │
│  Card number                      Subtotal    $53.00    │
│  [4242 4242 4242 4242]            Tax          $4.24    │
│                                   ─────────────         │
│  Expiry     CVC                   Total       $57.24    │
│  [12/25]    [123]                                       │
│                                                         │
│  Name on card                                           │
│  [John Doe]                                             │
│                                                         │
│           [Pay $57.24]                                  │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**What you see:**
- Stripe's hosted checkout page
- Credit card form
- Order summary
- Secure payment processing
- Redirects to success page after payment

---

### Order Success (`/checkout/success`)

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│                        ✓                                │
│                                                         │
│               Order Confirmed!                          │
│                                                         │
│         Thank you for your order                        │
│                                                         │
│         Order Number: BT-2024-001234                    │
│                                                         │
│    A confirmation email has been sent to                │
│              john@example.com                           │
│                                                         │
│    [View Order Details]    [Continue Shopping]          │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**What you see:**
- Success checkmark animation
- Order number (format: BT-YYYY-XXXXXX)
- Email confirmation notice
- Links to view order or continue shopping

---

### User Dashboard (`/dashboard`)

```
┌─────────────────────────────────────────────────────────┐
│  Welcome back, John!                                    │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │
│  │   Orders    │  │   Designs   │  │    Spent    │      │
│  │      5      │  │      3      │  │   $287.50   │      │
│  └─────────────┘  └─────────────┘  └─────────────┘      │
│                                                         │
├─────────────────────────────────────────────────────────┤
│  Recent Orders                        [View All →]      │
│  ─────────────                                          │
│  ┌────────────────────────────────────────────────┐     │
│  │ #BT-2024-001234  │ Pending  │ $57.24 │ Dec 27 │     │
│  │ #BT-2024-001233  │ Delivered│ $85.00 │ Dec 20 │     │
│  │ #BT-2024-001232  │ Delivered│ $42.50 │ Dec 15 │     │
│  └────────────────────────────────────────────────┘     │
│                                                         │
├─────────────────────────────────────────────────────────┤
│  Saved Designs                        [View All →]      │
│  ─────────────                                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐               │
│  │ [preview]│  │ [preview]│  │ [preview]│               │
│  │ My Box 1 │  │ Logo Tote│  │ Gift Box │               │
│  │ $17.50   │  │ $22.00   │  │ $15.00   │               │
│  │[Add Cart]│  │[Add Cart]│  │[Add Cart]│               │
│  └──────────┘  └──────────┘  └──────────┘               │
└─────────────────────────────────────────────────────────┘
```

**What you see:**
- Personalized greeting
- Stats cards (orders, designs, total spent)
- Recent orders list with status badges
- Saved designs with quick "Add to Cart"

---

### Order Detail (`/dashboard/orders/[id]`)

```
┌─────────────────────────────────────────────────────────┐
│  ← Back to Orders                                       │
│                                                         │
│  Order #BT-2024-001234                                  │
│  Placed on December 27, 2024                            │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Status: ● Pending                                      │
│  ═══════════○───────────○───────────○                   │
│  Pending   Accepted   In Production  Delivered          │
│                                                         │
├─────────────────────────────────────────────────────────┤
│  Items                                                  │
│  ─────                                                  │
│  ┌────────────────────────────────────────────────┐     │
│  │ [img] Custom Box Pro                           │     │
│  │       Size: Medium, Color: Kraft               │     │
│  │       Qty: 2 × $17.50 = $35.00                 │     │
│  └────────────────────────────────────────────────┘     │
│  ┌────────────────────────────────────────────────┐     │
│  │ [img] Eco Tote Bag                             │     │
│  │       Size: Large, Print: Front Only           │     │
│  │       Qty: 1 × $18.00 = $18.00                 │     │
│  └────────────────────────────────────────────────┘     │
│                                                         │
├─────────────────────────────────────────────────────────┤
│  Shipping To           │  Order Summary                 │
│  ────────────          │  ─────────────                 │
│  John Doe              │  Subtotal:    $53.00           │
│  123 Main Street       │  Tax:          $4.24           │
│  Apt 4B                │  ─────────────────             │
│  New York, NY 10001    │  Total:       $57.24           │
│  (555) 123-4567        │                                │
├─────────────────────────────────────────────────────────┤
│  Timeline                                               │
│  ────────                                               │
│  ● Dec 27, 10:30 AM - Order placed                      │
│  ○ Awaiting acceptance...                               │
└─────────────────────────────────────────────────────────┘
```

**What you see:**
- Order number and date
- Visual progress bar showing current status
- All items with full configuration details
- Shipping address
- Price breakdown
- Status timeline with timestamps

---

### Admin Dashboard (`/admin`)

```
┌─────────────────────────────────────────────────────────┐
│  ┌──────────┐                                           │
│  │ Dashboard│  Admin Dashboard                          │
│  │ Orders   │                                           │
│  │ Products │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐
│  │ Metrics  │  │Pending │ │ Today  │ │  Week  │ │ Month  │
│  │ Settings │  │   3    │ │   5    │ │$1,250  │ │$4,850  │
│  └──────────┘  └────────┘ └────────┘ └────────┘ └────────┘
│                                                         │
│  Recent Orders                          [View All →]    │
│  ┌─────────────────────────────────────────────────┐    │
│  │ Order #     │ Customer    │ Status  │ Total    │    │
│  ├─────────────┼─────────────┼─────────┼──────────┤    │
│  │ BT-2024-001 │ John Doe    │ Pending │ $57.24   │    │
│  │ BT-2024-002 │ Jane Smith  │ Accepted│ $85.00   │    │
│  │ BT-2024-003 │ Bob Wilson  │ Shipped │ $42.50   │    │
│  └─────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
```

**What you see:**
- Sidebar navigation (Dashboard, Orders, Products, Metrics, Settings)
- KPI cards: Pending orders, Today's orders, Week/Month revenue
- Recent orders table with quick status view

---

### Admin Orders (`/admin/orders`)

```
┌─────────────────────────────────────────────────────────┐
│  Order Management                                       │
│                                                         │
│  Filter: [All ▾] [Pending] [Accepted] [Production] [Done]
│                                                         │
│  ┌─────────────────────────────────────────────────┐    │
│  │ Order #     │ Customer    │ Items│Status │Total │    │
│  ├─────────────┼─────────────┼──────┼───────┼──────┤    │
│  │ BT-2024-001 │ John Doe    │  3   │Pending│$57.24│ →  │
│  │ BT-2024-002 │ Jane Smith  │  1   │Accept.│$85.00│ →  │
│  │ BT-2024-003 │ Bob Wilson  │  2   │Prod.  │$42.50│ →  │
│  │ BT-2024-004 │ Alice Brown │  1   │Deliv. │$22.00│ →  │
│  │ BT-2024-005 │ Charlie Lee │  4   │Cancel │$95.00│ →  │
│  └─────────────────────────────────────────────────┘    │
│                                                         │
│  [← Previous]                           [Next →]        │
└─────────────────────────────────────────────────────────┘
```

**What you see:**
- Filter tabs by order status
- Sortable/paginated orders table
- Click row to view order details

---

### Admin Order Detail (`/admin/orders/[id]`)

```
┌─────────────────────────────────────────────────────────┐
│  ← Back                    Order #BT-2024-001234        │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Current Status: ● Pending                              │
│                                                         │
│  Actions:                                               │
│  [Accept Order] [Cancel & Refund]                       │
│                                                         │
│  Add Note: [_______________________] [Update]           │
│                                                         │
├─────────────────────────────────────────────────────────┤
│  Customer: John Doe                                     │
│  Email: john@example.com                                │
│                                                         │
│  Items (3)                         Shipping Address     │
│  ─────────                         ────────────────     │
│  • Custom Box Pro ×2  $35.00       John Doe             │
│  • Eco Tote Bag ×1    $18.00       123 Main Street      │
│                                    New York, NY 10001   │
│  Subtotal: $53.00                  (555) 123-4567       │
│  Tax:       $4.24                                       │
│  Total:    $57.24                                       │
│                                                         │
├─────────────────────────────────────────────────────────┤
│  Status History                                         │
│  ──────────────                                         │
│  • Dec 27, 10:30 AM - Order placed                      │
└─────────────────────────────────────────────────────────┘
```

**What you see:**
- Order details with customer info
- Action buttons based on current status:
  - Pending: "Accept Order", "Cancel & Refund"
  - Accepted: "Send to Manufacturer", "Cancel & Refund"
  - In Production: "Mark Delivered", "Cancel & Refund"
- Note input for status updates
- Complete status history with admin actions

---

## Order Status Flow

```
┌─────────┐    ┌──────────┐    ┌─────────────────┐    ┌───────────┐
│ PENDING │ →  │ ACCEPTED │ →  │ IN PRODUCTION   │ →  │ DELIVERED │
└────┬────┘    └────┬─────┘    └────────┬────────┘    └───────────┘
     │              │                   │
     └──────────────┴───────────────────┘
                    ↓
              ┌───────────┐
              │ CANCELLED │  (with refund)
              └───────────┘
```

**Email Notifications:**
| Status Change | Customer Email | Manufacturer Email |
|---------------|----------------|-------------------|
| Order Placed | ✅ Confirmation | ❌ |
| Accepted | ✅ Update | ❌ |
| In Production | ✅ Update | ✅ Order details |
| Delivered | ✅ Confirmation | ❌ |
| Cancelled | ✅ Refund notice | ❌ |

---

## Quick Setup Checklist

```bash
# 1. Clone and install
git clone <repo>
cd customex2
npm install

# 2. Set up environment variables
cp .env.example .env.local
# Fill in all API keys (see above)

# 3. Initialize Convex
npx convex dev
# This creates your Convex project and pushes schema

# 4. Set up Stripe webhook (for local dev)
stripe listen --forward-to localhost:3000/api/stripe-webhook

# 5. Run the app
npm run dev

# 6. Add yourself as admin (in Convex dashboard)
# Go to Data → admins → Add document
# { userId: "your_clerk_user_id", email: "you@example.com" }
```

---

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| "Unauthorized" on admin pages | Add your Clerk userId to `admins` table in Convex |
| Stripe checkout fails | Check `STRIPE_SECRET_KEY` and webhook secret |
| Images not loading | Verify Convex file storage is working |
| i18n not switching | Clear cookies, check `NEXT_LOCALE` cookie |
| Emails not sending | Verify `RESEND_API_KEY` and sender domain |
