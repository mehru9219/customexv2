# E-Commerce Platform for Custom Boxes & Tote Bags

## Project Overview

Build a web application for selling customizable boxes and tote bags. Customers can configure products with admin-defined options, upload images for customization, and checkout via Stripe. Admins manage products, dynamic fields, and orders with manufacturer fulfillment workflow.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 14+ (App Router) |
| Frontend | React 18+ with TypeScript |
| Database | Convex |
| Authentication | Clerk |
| Payments | Stripe (Checkout, Tax, Coupons, Refunds) |
| Email | Resend (or similar) |
| Maps/Address | Photon + Leaflet (autocomplete, US only) |
| Styling | Tailwind CSS |
| Language | English + Spanish (i18n) |

---

## User Roles

| Role | Access |
|------|--------|
| Guest | Browse products, cannot checkout |
| Customer | Browse, customize, checkout, dashboard, saved designs |
| Admin | Full product management, order management, settings |

---

## Database Schema (Convex)

### Products Table
```typescript
products: {
  _id: Id<"products">,
  name: string,
  description: string,
  type: "box" | "tote_bag",
  basePrice: number, // in cents (USD)
  images: string[], // product display images (not customization)
  isActive: boolean,
  createdAt: number,
  updatedAt: number,
}
```

### Dynamic Fields Table (Admin-created product options)
```typescript
productFields: {
  _id: Id<"productFields">,
  productId: Id<"products">,
  name: string, // e.g., "Size", "Material", "Color"
  nameEs: string, // Spanish translation
  fieldType: "select" | "multiselect" | "collapsible" | "checkbox" | "number",
  options: Array<{
    label: string,
    labelEs: string,
    priceModifier: number, // in cents, can be 0, positive, or negative
  }>,
  isRequired: boolean,
  displayOrder: number,
  createdAt: number,
}
```

### Saved Designs Table
```typescript
savedDesigns: {
  _id: Id<"savedDesigns">,
  userId: string, // Clerk user ID
  productId: Id<"products">,
  name: string, // user-given name for the design
  
  // Full configuration snapshot
  selectedFields: Array<{
    fieldId: Id<"productFields">,
    fieldName: string,
    selectedValue: string | string[] | number,
    priceModifier: number,
  }>,
  
  // Customization images
  customization: {
    type: "box" | "tote_bag",
    toteSide?: "front" | "front_back", // only for tote bags
    images: Array<{
      fileUrl: string, // Convex file storage URL
      position: { x: number, y: number },
      scale: number,
      rotation: number,
    }>,
  },
  
  totalPrice: number, // calculated total in cents
  createdAt: number,
  updatedAt: number,
}
```

### Orders Table
```typescript
orders: {
  _id: Id<"orders">,
  userId: string,
  orderNumber: string, // human-readable, e.g., "ORD-2024-001234"
  
  // Stripe
  stripePaymentIntentId: string,
  stripeCheckoutSessionId: string,
  
  // Items (snapshot at time of order)
  items: Array<{
    productId: Id<"products">,
    productName: string,
    productType: "box" | "tote_bag",
    quantity: number,
    unitPrice: number,
    
    // Configuration snapshot
    selectedFields: Array<{
      fieldName: string,
      selectedValue: string | string[] | number,
      priceModifier: number,
    }>,
    
    // Customization snapshot
    customization: {
      toteSide?: "front" | "front_back",
      images: Array<{
        fileUrl: string,
        position: { x: number, y: number },
        scale: number,
        rotation: number,
      }>,
    },
    
    itemTotal: number,
  }>,
  
  // Pricing
  subtotal: number,
  taxAmount: number,
  discountAmount: number,
  discountCode?: string,
  total: number,
  
  // Shipping
  shippingAddress: {
    fullName: string,
    addressLine1: string,
    addressLine2?: string,
    city: string,
    state: string,
    zipCode: string,
    country: "US", // US only
    phone: string,
  },
  
  // Status
  status: "pending" | "accepted" | "sent_to_manufacturer" | "delivered" | "cancelled",
  statusHistory: Array<{
    status: string,
    timestamp: number,
    adminId?: string,
    note?: string,
  }>,
  
  // Refund (if cancelled)
  refundId?: string,
  refundAmount?: number,
  refundReason?: string,
  
  createdAt: number,
  updatedAt: number,
}
```

### Admin Settings Table
```typescript
adminSettings: {
  _id: Id<"adminSettings">,
  manufacturerEmail: string,
  emailTemplates: {
    orderConfirmed: string,
    orderCancelled: string,
    orderDelivered: string,
    manufacturerOrder: string,
  },
  createdAt: number,
  updatedAt: number,
}
```

### Cart Table (persistent cart)
```typescript
cartItems: {
  _id: Id<"cartItems">,
  userId: string,
  productId: Id<"products">,
  quantity: number,
  selectedFields: Array<{
    fieldId: Id<"productFields">,
    fieldName: string,
    selectedValue: string | string[] | number,
    priceModifier: number,
  }>,
  customization: {
    type: "box" | "tote_bag",
    toteSide?: "front" | "front_back",
    images: Array<{
      fileUrl: string,
      position: { x: number, y: number },
      scale: number,
      rotation: number,
    }>,
  },
  createdAt: number,
}
```

---

## Application Routes

### Public Routes
```
/                       → Homepage (featured products, hero)
/products               → All products listing
/products/[id]          → Single product page with configurator
/cart                   → Shopping cart
/checkout               → Checkout with address + payment
/checkout/success       → Order confirmation
```

### Protected Routes (Customer)
```
/dashboard              → User dashboard overview
/dashboard/orders       → Order history
/dashboard/orders/[id]  → Single order details
/dashboard/designs      → Saved designs list
```

### Admin Routes
```
/admin                  → Admin dashboard (order stats, recent orders)
/admin/orders           → All orders list with filters
/admin/orders/[id]      → Single order management
/admin/products         → Products list
/admin/products/new     → Create product
/admin/products/[id]    → Edit product + manage dynamic fields
/admin/settings         → Manufacturer email, templates
```

---

## Core Features - Detailed Specifications

### 1. Product Page (`/products/[id]`)

**Layout:**
```
┌─────────────────────────────────────────────────────────┐
│  ┌──────────────┐   Product Name                        │
│  │              │   $XX.XX (base price)                 │
│  │   Product    │                                       │
│  │   Gallery    │   ─────────────────────────           │
│  │              │   [Dynamic Field 1: ▼ Select]         │
│  └──────────────┘   [Dynamic Field 2: ○ ○ ○ ]           │
│                     [Dynamic Field 3: □ □ □ ]           │
│                     ... (admin-configured fields)       │
│                                                         │
│                     ─────────────────────────           │
│                     Customization:                      │
│                     [📷 Add Image]  (0/5 images)        │
│                     [thumbnails of added images here]   │
│                                                         │
│                     ─────────────────────────           │
│                     Quantity: [- 1 +]                   │
│                                                         │
│                     Total: $XX.XX                       │
│                     [Add to Cart]                       │
└─────────────────────────────────────────────────────────┘
```

**Behavior:**
- Price updates dynamically as user selects options
- "Add Image" button opens native file picker
- After file selection → Customization Popup opens
- Supported formats: PNG, JPG (max 10MB per image, max 5 images total)

---

### 2. Customization Popup (Modal)

**For Tote Bags:**
```
┌─────────────────────────────────────────────────────────┐
│  Customize Your Tote Bag                           [X]  │
│  ───────────────────────────────────────────────────    │
│                                                         │
│  Side: ○ Front only (default)  ○ Front + Back           │
│                                                         │
│  ┌─────────────────────┐  ┌─────────────────────┐       │
│  │                     │  │                     │       │
│  │      [IMAGE]        │  │      [IMAGE]        │       │
│  │                     │  │    (if selected)    │       │
│  │      FRONT          │  │       BACK          │       │
│  └─────────────────────┘  └─────────────────────┘       │
│                                                         │
│  Images (2/5):                                          │
│  [img1 ✕] [img2 ✕] [+ Add More]                         │
│                                                         │
│  ───────────────────────────────────────────────────    │
│  [Cancel]                                    [Done]     │
└─────────────────────────────────────────────────────────┘
```

**For Boxes (Cube Net):**
```
┌─────────────────────────────────────────────────────────┐
│  Customize Your Box                                [X]  │
│  ───────────────────────────────────────────────────    │
│                                                         │
│               ┌───────────┐                             │
│               │    TOP    │                             │
│               │  (subtle) │                             │
│               └───────────┘                             │
│  ┌───────────┬───────────┬───────────┬───────────┐      │
│  │   LEFT    │   FRONT   │   RIGHT   │   BACK    │      │
│  │  (subtle) │  (subtle) │  (subtle) │  (subtle) │      │
│  └───────────┴───────────┴───────────┴───────────┘      │
│               ┌───────────┐                             │
│               │  BOTTOM   │                             │
│               │  (subtle) │                             │
│               └───────────┘                             │
│                                                         │
│  ↑ One continuous canvas - drag images anywhere         │
│  ↑ Face labels are subtle watermarks for guidance       │
│                                                         │
│  Images (1/5):                                          │
│  [img1 ✕] [+ Add More]                                  │
│                                                         │
│  ───────────────────────────────────────────────────    │
│  [Cancel]                                    [Done]     │
└─────────────────────────────────────────────────────────┘
```

**Image Interaction on Canvas:**
- User can drag image to position
- User can resize (scale) image
- User can rotate image
- Each image has an [✕] button to remove
- Maximum 5 images total

---

### 3. Add to Cart Flow

```
User clicks "Add to Cart"
         │
         ▼
┌─────────────────────────┐
│ Are there any images    │
│ in customization?       │
└─────────────────────────┘
         │
    No ──┴── Yes
    │        │
    ▼        ▼
┌────────────────────┐    Add to cart
│ Warning Modal:     │    directly
│                    │
│ "Are you sure you  │
│ want to continue   │
│ without            │
│ customization?"    │
│                    │
│ [Yes, continue]    │
│ [Add Images]       │
└────────────────────┘
    │           │
    ▼           ▼
Add to cart   Open file
              picker → popup
```

---

### 4. Checkout Flow

**Step 1: Cart Review (`/cart`)**
- List all items with thumbnails, configs, customization previews
- Quantity adjustment
- Remove items
- Apply discount code (Stripe Coupons)
- Subtotal display
- [Proceed to Checkout] button

**Step 2: Checkout (`/checkout`)**
- Shipping address form with Photon/Leaflet autocomplete
- US addresses only - validate and restrict
- Show order summary
- [Pay with Stripe] button → Stripe Checkout Session

**Step 3: Stripe Checkout**
- Stripe hosted checkout page
- Tax calculated via Stripe Tax
- On success → redirect to `/checkout/success`
- On cancel → redirect back to `/cart`

**Step 4: Success (`/checkout/success`)**
- Order confirmation with order number
- Email sent to customer
- Order created in database with status "pending"

---

### 5. User Dashboard

**Orders Page (`/dashboard/orders`):**
```
┌─────────────────────────────────────────────────────────┐
│  My Orders                                              │
│  ───────────────────────────────────────────────────    │
│                                                         │
│  ┌─────────────────────────────────────────────────┐    │
│  │ Order #ORD-2024-001234                          │    │
│  │ Dec 15, 2024 · 3 items · $89.99                 │    │
│  │ Status: [🟡 Accepted]                           │    │
│  │                                    [View Order] │    │
│  └─────────────────────────────────────────────────┘    │
│                                                         │
│  ┌─────────────────────────────────────────────────┐    │
│  │ Order #ORD-2024-001198                          │    │
│  │ Dec 10, 2024 · 1 item · $24.99                  │    │
│  │ Status: [🟢 Delivered]                          │    │
│  │                                    [View Order] │    │
│  └─────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
```

**Saved Designs Page (`/dashboard/designs`):**
```
┌─────────────────────────────────────────────────────────┐
│  My Saved Designs                                       │
│  ───────────────────────────────────────────────────    │
│                                                         │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐           │
│  │ [Preview]  │ │ [Preview]  │ │ [Preview]  │           │
│  │            │ │            │ │            │           │
│  │ "Logo Box" │ │ "Event Bag"│ │ "Gift Box" │           │
│  │ Box · Med  │ │ Tote · Lrg │ │ Box · Sm   │           │
│  │            │ │            │ │            │           │
│  │[Reorder]   │ │[Reorder]   │ │[Reorder]   │           │
│  │[Duplicate] │ │[Duplicate] │ │[Duplicate] │           │
│  │[Delete]    │ │[Delete]    │ │[Delete]    │           │
│  └────────────┘ └────────────┘ └────────────┘           │
└─────────────────────────────────────────────────────────┘
```

**Design Actions:**
- **Reorder**: Opens checkout directly with full saved configuration
- **Duplicate**: Creates a copy (for editing)
- **Delete**: Removes design (with confirmation)

---

### 6. Admin Dashboard

**Main Dashboard (`/admin`):**
- Today's orders count
- Pending orders count (need attention)
- Recent orders list
- Quick stats (revenue this week/month)

**Orders Management (`/admin/orders`):**
```
┌─────────────────────────────────────────────────────────┐
│  Orders                              [Filter ▼] [Search]│
│  ───────────────────────────────────────────────────    │
│                                                         │
│  │ Order       │ Customer    │ Total  │ Status    │     │
│  ├─────────────┼─────────────┼────────┼───────────┤     │
│  │ ORD-001234  │ John Doe    │ $89.99 │ 🟡 Pending │     │
│  │ ORD-001233  │ Jane Smith  │ $45.00 │ 🟢 Accepted│     │
│  │ ORD-001232  │ Bob Wilson  │ $120.00│ 🔵 Sent    │     │
│  │ ORD-001231  │ Alice Brown │ $67.50 │ ✅ Deliver │     │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Single Order View (`/admin/orders/[id]`):**
```
┌─────────────────────────────────────────────────────────┐
│  Order #ORD-2024-001234                                 │
│  ───────────────────────────────────────────────────    │
│                                                         │
│  Status: [🟡 Pending]                                   │
│                                                         │
│  ┌─────────────────────────────────────────────────┐    │
│  │ Actions:                                        │    │
│  │ [✓ Accept Order]  [✕ Cancel & Refund]           │    │
│  │ [📧 Send to Manufacturer]  [✅ Mark Delivered]  │    │
│  └─────────────────────────────────────────────────┘    │
│                                                         │
│  Customer: John Doe (john@email.com)                    │
│  Shipping: 123 Main St, New York, NY 10001              │
│                                                         │
│  Items:                                                 │
│  ┌─────────────────────────────────────────────────┐    │
│  │ [Preview] Medium Box × 2                        │    │
│  │           Size: Medium (+$5)                    │    │
│  │           Color: Kraft                          │    │
│  │           Customization: 2 images               │    │
│  │           [Download Images]                     │    │
│  │                                      $45.00     │    │
│  └─────────────────────────────────────────────────┘    │
│                                                         │
│  Subtotal: $85.00                                       │
│  Tax: $7.65                                             │
│  Discount (SAVE10): -$8.50                              │
│  Total: $84.15                                          │
│                                                         │
│  Status History:                                        │
│  • Dec 15, 2:30 PM - Order placed                       │
│  • Dec 15, 3:45 PM - Accepted by admin@store.com        │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Admin Actions:**
| Action | Behavior |
|--------|----------|
| Accept Order | Status → "accepted", email sent to customer |
| Cancel & Refund | Stripe refund issued, status → "cancelled", email to customer |
| Send to Manufacturer | Email sent with order details + downloadable images, status → "sent_to_manufacturer" |
| Mark Delivered | Status → "delivered", email to customer |

---

### 7. Product Management (Admin)

**Products List (`/admin/products`):**
- Table with: Name, Type, Base Price, Status, Actions
- [+ Add Product] button
- Toggle active/inactive

**Product Editor (`/admin/products/[id]`):**
```
┌─────────────────────────────────────────────────────────┐
│  Edit Product                                           │
│  ───────────────────────────────────────────────────    │
│                                                         │
│  Basic Info:                                            │
│  Name (EN): [________________]                          │
│  Name (ES): [________________]                          │
│  Description (EN): [___________________________]        │
│  Description (ES): [___________________________]        │
│  Type: ○ Box  ○ Tote Bag                                │
│  Base Price: $[____]                                    │
│  Images: [Upload] [img1] [img2] [img3]                  │
│  Active: [✓]                                            │
│                                                         │
│  ───────────────────────────────────────────────────    │
│  Dynamic Fields:                          [+ Add Field] │
│                                                         │
│  ┌─────────────────────────────────────────────────┐    │
│  │ 1. Size (select) [Required]           [Edit][✕] │    │
│  │    Options: Small, Medium (+$5), Large (+$10)   │    │
│  └─────────────────────────────────────────────────┘    │
│  ┌─────────────────────────────────────────────────┐    │
│  │ 2. Color (select)                     [Edit][✕] │    │
│  │    Options: White, Kraft, Black                 │    │
│  └─────────────────────────────────────────────────┘    │
│  ┌─────────────────────────────────────────────────┐    │
│  │ 3. Extras (collapsible, multiselect)  [Edit][✕] │    │
│  │    Options: Handle (+$2), Window (+$3)          │    │
│  └─────────────────────────────────────────────────┘    │
│                                                         │
│  [Save Product]                                         │
└─────────────────────────────────────────────────────────┘
```

**Add/Edit Field Modal:**
```
┌─────────────────────────────────────────┐
│  Add Field                         [X]  │
│  ─────────────────────────────────────  │
│                                         │
│  Name (EN): [________________]          │
│  Name (ES): [________________]          │
│                                         │
│  Type: [▼ Select          ]             │
│        • Select (single choice)         │
│        • Multi-select (multiple)        │
│        • Checkbox group                 │
│        • Collapsible section            │
│        • Number input                   │
│                                         │
│  Required: [✓]                          │
│                                         │
│  Options:                  [+ Add]      │
│  ┌─────────────────────────────────┐    │
│  │ Label: [Small]  ES: [Pequeño]   │    │
│  │ Price modifier: $[0]        [✕] │    │
│  └─────────────────────────────────┘    │
│  ┌─────────────────────────────────┐    │
│  │ Label: [Medium] ES: [Mediano]   │    │
│  │ Price modifier: $[5]        [✕] │    │
│  └─────────────────────────────────┘    │
│                                         │
│  [Cancel]                     [Save]    │
└─────────────────────────────────────────┘
```

---

### 8. Email Templates

**To Customer - Order Confirmed:**
```
Subject: Order #{orderNumber} Confirmed!

Hi {customerName},

Great news! Your order has been confirmed and is being prepared.

Order: #{orderNumber}
Items: {itemsSummary}
Total: ${total}

We'll notify you when it ships.

Thanks for shopping with us!
```

**To Customer - Order Cancelled:**
```
Subject: Order #{orderNumber} Cancelled - Refund Issued

Hi {customerName},

Your order #{orderNumber} has been cancelled.

A refund of ${refundAmount} has been issued to your original payment method.
Please allow 5-10 business days for processing.

Reason: {refundReason}

Questions? Reply to this email.
```

**To Customer - Order Delivered:**
```
Subject: Order #{orderNumber} Delivered!

Hi {customerName},

Your order has been marked as delivered!

Order: #{orderNumber}

We hope you love your {productType}!

Thanks for your business!
```

**To Manufacturer:**
```
Subject: New Order - #{orderNumber}

New order received:

Order Number: #{orderNumber}
Customer: {customerName}

Items:
{foreach item}
- {productName} × {quantity}
  Type: {productType}
  Configuration: {configurationDetails}
  Customization Images: [Download Link]
{/foreach}

Shipping Address:
{shippingAddress}

Please confirm receipt of this order.
```

---

## Implementation Order

### Phase 1: Foundation
1. Initialize Next.js project with TypeScript
2. Set up Convex database with schemas
3. Configure Clerk authentication
4. Set up Tailwind CSS
5. Create basic layout components (header, footer, navigation)
6. Implement i18n (English + Spanish)

### Phase 2: Public Product Experience
7. Build homepage with featured products
8. Build products listing page
9. Build product detail page (static, no customization yet)
10. Implement dynamic fields rendering based on product configuration

### Phase 3: Customization Editor
11. Build image upload component
12. Build customization popup modal
13. Implement tote bag canvas (front/back toggle)
14. Implement box net canvas (6-face layout)
15. Add image drag/resize/rotate functionality
16. Add image remove functionality
17. Implement 5-image limit

### Phase 4: Cart & Checkout
18. Build cart functionality (add, remove, update quantity)
19. Build cart page with customization previews
20. Implement "no customization" warning modal
21. Build checkout page with address form
22. Integrate Photon/Leaflet for address autocomplete
23. Implement US-only address validation
24. Integrate Stripe Checkout
25. Implement Stripe Tax
26. Implement Stripe Coupons/Discounts
27. Build order success page
28. Implement order creation in database

### Phase 5: User Dashboard
29. Build dashboard layout
30. Build orders list page
31. Build order detail page
32. Build saved designs page
33. Implement save design functionality
34. Implement duplicate design
35. Implement delete design
36. Implement one-click reorder

### Phase 6: Admin Panel
37. Build admin layout with navigation
38. Build admin dashboard with stats
39. Build orders list with filters
40. Build order detail page with actions
41. Implement Accept Order action
42. Implement Cancel & Refund action (Stripe refund)
43. Implement Send to Manufacturer action
44. Implement Mark Delivered action
45. Build products list page
46. Build product create/edit page
47. Build dynamic field management UI
48. Build admin settings page

### Phase 7: Emails & Notifications
49. Set up email provider (Resend)
50. Implement customer email templates
51. Implement manufacturer email template
52. Implement order notification sound for admin
53. Add email sending to all status change actions

### Phase 8: Polish & Testing
54. Responsive design pass (not mobile-first, but functional)
55. Error handling and loading states
56. Form validations
57. Testing all flows end-to-end

---

## Technical Notes

### File Storage (Convex)
- Use Convex file storage for uploaded customization images
- Generate URLs for manufacturer downloads
- Clean up orphaned files periodically

### Stripe Integration
- Use Stripe Checkout for payment flow
- Use Stripe Tax for automatic tax calculation
- Use Stripe Coupons for discount codes
- Use Stripe Refunds API for cancellations
- Store all Stripe IDs for reference

### Address Validation
- Use Photon for geocoding/autocomplete
- Use Leaflet for map display (optional)
- Validate US addresses only
- Store standardized address format

### Canvas Implementation (Customization Editor)
- Use HTML5 Canvas or a library like Fabric.js
- Implement touch support for basic mobile functionality
- Save canvas state as JSON (positions, scales, rotations)
- Generate preview images for cart/orders

### i18n Setup
- Use next-intl or similar
- Default locale: English
- Supported: English, Spanish
- Translate: UI strings, product names/descriptions, email templates

---

## Environment Variables

```env
# Convex
CONVEX_DEPLOYMENT=
NEXT_PUBLIC_CONVEX_URL=

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

# Stripe
STRIPE_SECRET_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=

# Email
RESEND_API_KEY=

# App
NEXT_PUBLIC_APP_URL=
MANUFACTURER_EMAIL=
```

---

## Success Criteria

- [ ] Customer can browse and configure products with dynamic options
- [ ] Customer can upload up to 5 images and position them on 2D canvas
- [ ] Customer can checkout via Stripe with tax and discounts
- [ ] Customer can view orders and save/reorder designs
- [ ] Admin can create products with custom dynamic fields
- [ ] Admin can manage orders (accept, cancel/refund, send to mfg, deliver)
- [ ] Manufacturer receives formatted email with downloadable images
- [ ] All emails send correctly at each status change
- [ ] App works in English and Spanish
- [ ] App is responsive (functional on mobile, optimized for desktop)
