# BoxTote Implementation Plan

> Strategic planning document for building the BoxTote e-commerce platform. This covers architecture decisions, implementation phases, integration strategies, and development workflow.

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Development Environment Setup](#2-development-environment-setup)
3. [Phase 1: Foundation](#3-phase-1-foundation)
4. [Phase 2: Product Experience](#4-phase-2-product-experience)
5. [Phase 3: Customization Editor](#5-phase-3-customization-editor)
6. [Phase 4: Cart & Checkout](#6-phase-4-cart--checkout)
7. [Phase 5: User Dashboard](#7-phase-5-user-dashboard)
8. [Phase 6: Admin Panel](#8-phase-6-admin-panel)
9. [Phase 7: Emails & Notifications](#9-phase-7-emails--notifications)
10. [Phase 8: Polish & Launch](#10-phase-8-polish--launch)
11. [Integration Strategies](#11-integration-strategies)
12. [Risk Mitigation](#12-risk-mitigation)
13. [Development Workflow](#13-development-workflow)

---

## 1. Architecture Overview

### 1.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              FRONTEND                                    │
│                         Next.js 14 (App Router)                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │   Public    │  │  Customer   │  │    Admin    │  │    Auth     │     │
│  │   Pages     │  │  Dashboard  │  │   Panel     │  │   (Clerk)   │     │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘     │
└────────────────────────────────┬────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                              BACKEND                                     │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                         Convex                                   │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐         │    │
│  │  │ Database │  │ File     │  │ Real-time│  │ Server   │         │    │
│  │  │ (Tables) │  │ Storage  │  │ Subscript│  │ Functions│         │    │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘         │    │
│  └─────────────────────────────────────────────────────────────────┘    │
└────────────────────────────────┬────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                          EXTERNAL SERVICES                               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐                 │
│  │  Clerk   │  │  Stripe  │  │  Resend  │  │  Photon  │                 │
│  │  (Auth)  │  │ (Payment)│  │ (Email)  │  │  (Geo)   │                 │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘                 │
└─────────────────────────────────────────────────────────────────────────┘
```

### 1.2 Why This Stack?

| Technology | Why We're Using It |
|------------|-------------------|
| **Next.js 14** | App Router for better layouts, server components for SEO, built-in optimization |
| **Convex** | Real-time by default, TypeScript-first, file storage included, no separate backend needed |
| **Clerk** | Drop-in auth, handles edge cases (MFA, social login), integrates with Convex |
| **Stripe** | Industry standard, handles tax, coupons, refunds - less code for us |
| **Tailwind** | Rapid UI development, consistent design tokens, no CSS file management |
| **Resend** | Simple API, React email templates, good deliverability |

### 1.3 Data Flow Patterns

**Read Flow (Product Page):**
```
User visits /products/[id]
       │
       ▼
Next.js Server Component
       │
       ▼
Convex Query (getProduct)
       │
       ▼
Returns product + fields
       │
       ▼
Render with real-time subscription for price updates
```

**Write Flow (Add to Cart):**
```
User clicks "Add to Cart"
       │
       ▼
Client calls Convex Mutation (addToCart)
       │
       ▼
Convex validates auth + data
       │
       ▼
Inserts into cartItems table
       │
       ▼
Real-time update pushes to all user's tabs
       │
       ▼
UI updates cart badge automatically
```

**Payment Flow:**
```
User clicks "Pay"
       │
       ▼
Convex Action creates Stripe Checkout Session
       │
       ▼
Redirect to Stripe hosted checkout
       │
       ▼
User completes payment
       │
       ▼
Stripe sends webhook to /api/stripe-webhook
       │
       ▼
Next.js API route verifies + calls Convex mutation
       │
       ▼
Order created, cart cleared, email sent
```

---

## 2. Development Environment Setup

### 2.1 Prerequisites

```bash
# Required versions
Node.js >= 18.17
npm >= 9.0 (or pnpm/yarn)
Git
```

### 2.2 Project Initialization

**Step 1: Create Next.js Project**
```bash
npx create-next-app@latest boxtote --typescript --tailwind --eslint --app --src-dir
cd boxtote
```

**Step 2: Install Core Dependencies**
```bash
# Convex
npm install convex

# Clerk
npm install @clerk/nextjs

# Stripe
npm install stripe @stripe/stripe-js

# UI Utilities
npm install clsx tailwind-merge lucide-react

# Form handling
npm install zod react-hook-form @hookform/resolvers

# Email
npm install resend @react-email/components

# Canvas (for customization editor)
npm install fabric
# Alternative: npm install konva react-konva

# Maps
npm install leaflet react-leaflet
npm install -D @types/leaflet

# i18n
npm install next-intl

# Dev dependencies
npm install -D prettier prettier-plugin-tailwindcss
```

**Step 3: Initialize Convex**
```bash
npx convex dev
# This creates convex/ folder and connects to Convex cloud
```

**Step 4: Environment Variables**
```env
# .env.local

# Convex (auto-generated)
CONVEX_DEPLOYMENT=dev:xxx
NEXT_PUBLIC_CONVEX_URL=https://xxx.convex.cloud

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxx
CLERK_SECRET_KEY=sk_test_xxx
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Stripe
STRIPE_SECRET_KEY=sk_test_xxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

# Resend
RESEND_API_KEY=re_xxx

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 2.3 Project Structure

```
boxtote/
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx                    # Homepage
│   │   │   ├── products/
│   │   │   │   ├── page.tsx                # Products list
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx            # Product detail
│   │   │   └── cart/
│   │   │       └── page.tsx                # Cart
│   │   ├── (auth)/
│   │   │   ├── sign-in/[[...sign-in]]/
│   │   │   │   └── page.tsx
│   │   │   └── sign-up/[[...sign-up]]/
│   │   │       └── page.tsx
│   │   ├── (dashboard)/
│   │   │   └── dashboard/
│   │   │       ├── page.tsx                # Overview
│   │   │       ├── orders/
│   │   │       │   ├── page.tsx            # Orders list
│   │   │       │   └── [id]/page.tsx       # Order detail
│   │   │       └── designs/
│   │   │           └── page.tsx            # Saved designs
│   │   ├── (admin)/
│   │   │   └── admin/
│   │   │       ├── page.tsx                # Admin dashboard
│   │   │       ├── orders/
│   │   │       │   ├── page.tsx
│   │   │       │   └── [id]/page.tsx
│   │   │       ├── products/
│   │   │       │   ├── page.tsx
│   │   │       │   ├── new/page.tsx
│   │   │       │   └── [id]/page.tsx
│   │   │       └── settings/
│   │   │           └── page.tsx
│   │   ├── checkout/
│   │   │   ├── page.tsx                    # Checkout form
│   │   │   └── success/page.tsx            # Success page
│   │   ├── api/
│   │   │   └── stripe-webhook/
│   │   │       └── route.ts                # Stripe webhook handler
│   │   ├── layout.tsx                      # Root layout
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                             # Reusable primitives
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── select.tsx
│   │   │   ├── modal.tsx
│   │   │   ├── toast.tsx
│   │   │   └── skeleton.tsx
│   │   ├── features/                       # Feature components
│   │   │   ├── product-card.tsx
│   │   │   ├── product-configurator.tsx
│   │   │   ├── customization-editor.tsx
│   │   │   ├── cart-item.tsx
│   │   │   ├── order-card.tsx
│   │   │   └── design-card.tsx
│   │   └── layouts/                        # Layout components
│   │       ├── header.tsx
│   │       ├── footer.tsx
│   │       ├── dashboard-sidebar.tsx
│   │       └── admin-sidebar.tsx
│   ├── lib/
│   │   ├── utils.ts                        # Utility functions
│   │   ├── constants.ts                    # App constants
│   │   └── validations.ts                  # Zod schemas
│   ├── hooks/
│   │   ├── use-cart.ts
│   │   ├── use-toast.ts
│   │   └── use-customization.ts
│   ├── types/
│   │   └── index.ts                        # Shared types
│   └── i18n/
│       ├── en.json
│       └── es.json
├── convex/
│   ├── schema.ts                           # Database schema
│   ├── products.ts                         # Product queries/mutations
│   ├── productFields.ts                    # Dynamic fields
│   ├── cart.ts                             # Cart operations
│   ├── orders.ts                           # Order operations
│   ├── savedDesigns.ts                     # Saved designs
│   ├── admin.ts                            # Admin operations
│   ├── stripe.ts                           # Stripe actions
│   ├── emails.ts                           # Email actions
│   └── _generated/                         # Auto-generated
├── public/
│   ├── sounds/
│   │   └── notification.mp3                # New order sound
│   └── images/
├── emails/                                 # React email templates
│   ├── order-placed.tsx
│   ├── order-accepted.tsx
│   ├── order-cancelled.tsx
│   ├── order-delivered.tsx
│   └── manufacturer-order.tsx
├── .env.local
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## 3. Phase 1: Foundation

**Duration:** ~3-4 days
**Goal:** Working skeleton with auth and database

### 3.1 Database Schema First

**Rationale:** Define the complete schema upfront. Convex's TypeScript integration means schema changes cascade to type errors, catching issues early.

**Implementation Order:**
1. Create `convex/schema.ts` with all tables
2. Run `npx convex dev` to generate types
3. Create seed data script for development

**Schema Considerations:**

```typescript
// convex/schema.ts
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Products - straightforward
  products: defineTable({
    name: v.string(),
    nameEs: v.string(),
    description: v.string(),
    descriptionEs: v.string(),
    type: v.union(v.literal("box"), v.literal("tote_bag")),
    basePrice: v.number(), // cents
    images: v.array(v.string()), // storage IDs
    isActive: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_active", ["isActive"]),

  // Product fields - needs careful design for flexibility
  productFields: defineTable({
    productId: v.id("products"),
    name: v.string(),
    nameEs: v.string(),
    fieldType: v.union(
      v.literal("select"),
      v.literal("button_group"),
      v.literal("multiselect"),
      v.literal("collapsible"),
      v.literal("checkbox"),
      v.literal("number")
    ),
    options: v.array(v.object({
      label: v.string(),
      labelEs: v.string(),
      priceModifier: v.number(),
    })),
    // For number type
    min: v.optional(v.number()),
    max: v.optional(v.number()),
    step: v.optional(v.number()),
    // Common
    isRequired: v.boolean(),
    displayOrder: v.number(),
    createdAt: v.number(),
  }).index("by_product", ["productId"]),

  // Cart items - snapshot selected options
  cartItems: defineTable({
    userId: v.string(),
    productId: v.id("products"),
    quantity: v.number(),
    selectedFields: v.array(v.object({
      fieldId: v.id("productFields"),
      fieldName: v.string(),
      selectedValue: v.union(v.string(), v.array(v.string()), v.number()),
      priceModifier: v.number(),
    })),
    customization: v.optional(v.object({
      type: v.union(v.literal("box"), v.literal("tote_bag")),
      toteSide: v.optional(v.union(v.literal("front"), v.literal("front_back"))),
      images: v.array(v.object({
        fileId: v.string(),
        position: v.object({ x: v.number(), y: v.number() }),
        scale: v.number(),
        rotation: v.number(),
        zIndex: v.number(),
      })),
    })),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),

  // Orders - complete snapshot
  orders: defineTable({
    userId: v.string(),
    orderNumber: v.string(),
    stripePaymentIntentId: v.string(),
    stripeCheckoutSessionId: v.string(),
    items: v.array(v.object({
      productId: v.id("products"),
      productName: v.string(),
      productType: v.union(v.literal("box"), v.literal("tote_bag")),
      quantity: v.number(),
      unitPrice: v.number(),
      selectedFields: v.array(v.object({
        fieldName: v.string(),
        selectedValue: v.union(v.string(), v.array(v.string()), v.number()),
        priceModifier: v.number(),
      })),
      customization: v.optional(v.object({
        toteSide: v.optional(v.string()),
        images: v.array(v.object({
          fileId: v.string(),
          position: v.object({ x: v.number(), y: v.number() }),
          scale: v.number(),
          rotation: v.number(),
        })),
      })),
      itemTotal: v.number(),
    })),
    subtotal: v.number(),
    taxAmount: v.number(),
    discountAmount: v.number(),
    discountCode: v.optional(v.string()),
    total: v.number(),
    shippingAddress: v.object({
      fullName: v.string(),
      addressLine1: v.string(),
      addressLine2: v.optional(v.string()),
      city: v.string(),
      state: v.string(),
      zipCode: v.string(),
      country: v.literal("US"),
      phone: v.string(),
    }),
    status: v.union(
      v.literal("pending"),
      v.literal("accepted"),
      v.literal("sent_to_manufacturer"),
      v.literal("delivered"),
      v.literal("cancelled")
    ),
    statusHistory: v.array(v.object({
      status: v.string(),
      timestamp: v.number(),
      adminId: v.optional(v.string()),
      note: v.optional(v.string()),
    })),
    refundId: v.optional(v.string()),
    refundAmount: v.optional(v.number()),
    refundReason: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["status"])
    .index("by_order_number", ["orderNumber"]),

  // Saved designs
  savedDesigns: defineTable({
    userId: v.string(),
    productId: v.id("products"),
    name: v.string(),
    selectedFields: v.array(v.object({
      fieldId: v.id("productFields"),
      fieldName: v.string(),
      selectedValue: v.union(v.string(), v.array(v.string()), v.number()),
      priceModifier: v.number(),
    })),
    customization: v.optional(v.object({
      type: v.union(v.literal("box"), v.literal("tote_bag")),
      toteSide: v.optional(v.union(v.literal("front"), v.literal("front_back"))),
      images: v.array(v.object({
        fileId: v.string(),
        position: v.object({ x: v.number(), y: v.number() }),
        scale: v.number(),
        rotation: v.number(),
        zIndex: v.number(),
      })),
    })),
    totalPrice: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),

  // Admin settings
  adminSettings: defineTable({
    key: v.string(),
    value: v.string(),
  }).index("by_key", ["key"]),

  // Admins list
  admins: defineTable({
    userId: v.string(),
    email: v.string(),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),
});
```

### 3.2 Authentication Setup

**Clerk + Convex Integration:**

```typescript
// convex/auth.config.ts
export default {
  providers: [
    {
      domain: process.env.CLERK_JWT_ISSUER_DOMAIN,
      applicationID: "convex",
    },
  ],
};
```

```typescript
// src/app/layout.tsx
import { ClerkProvider } from "@clerk/nextjs";
import { ConvexClientProvider } from "@/components/providers/convex-provider";

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html>
        <body>
          <ConvexClientProvider>
            {children}
          </ConvexClientProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
```

**Admin Detection Strategy:**

Option A (Simple - Clerk metadata):
- Add `role: "admin"` to user's publicMetadata in Clerk dashboard
- Check in middleware and Convex functions

Option B (Flexible - Convex table):
- Store admin user IDs in `admins` table
- Query table in Convex functions
- Can manage admins without Clerk dashboard access

**Recommendation:** Start with Option B for more flexibility.

### 3.3 Layout Structure

**Route Groups for Different Layouts:**

```
(public)   → Header + Footer (standard site layout)
(auth)     → Centered card layout (Clerk components)
(dashboard)→ Header + Sidebar + Content (customer area)
(admin)    → Admin header + Admin sidebar + Content
```

**Key Layout Components:**

1. **Header** - Logo, nav, language toggle, auth buttons, cart
2. **Footer** - Links, copyright
3. **Dashboard Sidebar** - Overview, Orders, Designs
4. **Admin Sidebar** - Dashboard, Orders, Products, Settings

### 3.4 UI Component Library

**Build minimal components from scratch vs using library:**

| Component | Build vs Import | Rationale |
|-----------|-----------------|-----------|
| Button | Build | Simple, control variants |
| Input | Build | Simple, consistent styling |
| Select | Build | Native + custom styling |
| Modal | Build | Control animation/behavior |
| Toast | Use Sonner | Complex, well-tested |
| Dropdown | Use Radix | Accessibility concerns |

**Base UI Components to Build:**

```typescript
// src/components/ui/button.tsx
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}
```

---

## 4. Phase 2: Product Experience

**Duration:** ~4-5 days
**Goal:** Browse and configure products (without customization editor)

### 4.1 Products Implementation Order

1. **Static product display first**
   - Create products listing page
   - Create product detail page (static view)
   - Add seed data with a few products
   
2. **Add dynamic fields rendering**
   - Build field type components (select, button group, etc.)
   - Wire up price calculation
   - Add validation for required fields

3. **Add to cart (without images)**
   - Build cart mutation
   - Build "no customization" warning modal
   - Add success toast

### 4.2 Dynamic Field Rendering Strategy

**Component Architecture:**

```
ProductConfigurator
├── DynamicField (switch on type)
│   ├── SelectField
│   ├── ButtonGroupField
│   ├── MultiselectField
│   ├── CollapsibleField
│   ├── CheckboxField
│   └── NumberField
└── PriceSummary
```

**State Management:**

```typescript
// Use useReducer for complex form state
type FieldState = Map<string, string | string[] | number>;

const [fieldState, dispatch] = useReducer(fieldReducer, initialState);

// Calculate price reactively
const totalPrice = useMemo(() => {
  let total = product.basePrice;
  for (const [fieldId, value] of fieldState) {
    const field = fields.find(f => f._id === fieldId);
    // Add modifiers based on selected values
  }
  return total * quantity;
}, [fieldState, quantity, product, fields]);
```

### 4.3 Price Calculation

**Rules:**
- All prices in cents (integers)
- Calculate on client for display
- Recalculate on server before checkout
- Never trust client-sent totals

**Implementation:**

```typescript
// src/lib/price.ts
export function calculateItemPrice(
  basePrice: number,
  selectedFields: SelectedField[],
  quantity: number
): number {
  const modifiersTotal = selectedFields.reduce((sum, field) => {
    if (Array.isArray(field.selectedValue)) {
      // Multiselect: sum all selected options
      return sum + field.priceModifier; // Already calculated
    }
    return sum + field.priceModifier;
  }, 0);
  
  return (basePrice + modifiersTotal) * quantity;
}

// For number fields, modifier is per unit
export function calculateNumberFieldModifier(
  value: number,
  modifierPerUnit: number
): number {
  return value * modifierPerUnit;
}
```

---

## 5. Phase 3: Customization Editor

**Duration:** ~5-7 days
**Goal:** Full image customization popup with drag/resize/rotate

### 5.1 Canvas Library Decision

**Options:**

| Library | Pros | Cons |
|---------|------|------|
| **Fabric.js** | Full-featured, object model, serialization | Larger bundle, learning curve |
| **Konva** | React-friendly, lighter, good performance | Less features than Fabric |
| **Raw Canvas** | Smallest bundle, full control | Lots of code, handle everything |

**Recommendation:** Fabric.js

**Rationale:**
- Built-in object selection, transformation handles
- Serialization/deserialization for saving state
- Well-documented for common use cases
- Active maintenance

### 5.2 Editor Architecture

```
CustomizationEditor (Modal)
├── EditorHeader
│   └── ToteSideToggle (for tote bags only)
├── CanvasContainer
│   ├── BoxNetCanvas OR ToteBagCanvas
│   └── FaceLabels (watermarks)
├── ImageStrip
│   ├── ImageThumbnail (with delete)
│   └── AddMoreButton
└── EditorFooter
    ├── CancelButton
    └── DoneButton
```

### 5.3 Canvas Implementation

**Box Net Canvas:**

```typescript
// The box net is a single canvas with face labels as guidance
const BOX_NET_LAYOUT = {
  width: 700,
  height: 500,
  faces: [
    { id: 'top', x: 200, y: 0, width: 150, height: 150 },
    { id: 'left', x: 0, y: 150, width: 150, height: 150 },
    { id: 'front', x: 150, y: 150, width: 150, height: 150 },
    { id: 'right', x: 300, y: 150, width: 150, height: 150 },
    { id: 'back', x: 450, y: 150, width: 150, height: 150 },
    { id: 'bottom', x: 200, y: 300, width: 150, height: 150 },
  ],
};

// Labels are Text objects with low opacity
faces.forEach(face => {
  canvas.add(new fabric.Text(face.id.toUpperCase(), {
    left: face.x + face.width / 2,
    top: face.y + face.height / 2,
    originX: 'center',
    originY: 'center',
    fontSize: 20,
    fill: 'rgba(0, 0, 0, 0.2)',
    selectable: false,
    evented: false,
  }));
});
```

**Image Manipulation:**

```typescript
// When user uploads image
async function addImageToCanvas(file: File) {
  // 1. Validate file
  if (!['image/png', 'image/jpeg'].includes(file.type)) {
    toast.error('Only PNG and JPG files accepted');
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    toast.error('Image must be smaller than 10MB');
    return;
  }
  
  // 2. Upload to Convex storage
  const storageId = await uploadFile(file);
  
  // 3. Add to canvas
  fabric.Image.fromURL(await getFileUrl(storageId), (img) => {
    img.set({
      left: canvas.width / 2,
      top: canvas.height / 2,
      originX: 'center',
      originY: 'center',
      // Scale to reasonable size
      scaleX: Math.min(1, 200 / img.width),
      scaleY: Math.min(1, 200 / img.height),
    });
    
    // Store reference to storage ID
    img.set('storageId', storageId);
    
    canvas.add(img);
    canvas.setActiveObject(img);
    canvas.renderAll();
  });
}
```

**Saving Canvas State:**

```typescript
// Serialize for storage
function getCanvasState(): CustomizationState {
  const images = canvas.getObjects('image').map((img, index) => ({
    fileId: img.get('storageId'),
    position: {
      x: (img.left / canvas.width) * 100,
      y: (img.top / canvas.height) * 100,
    },
    scale: img.scaleX,
    rotation: img.angle,
    zIndex: index,
  }));
  
  return {
    type: productType,
    toteSide: toteSide, // only for tote bags
    images,
  };
}
```

### 5.4 File Upload Strategy

**Flow:**
1. User selects file
2. Client validates (type, size)
3. Upload to Convex storage (returns storageId)
4. Use storageId to get URL for canvas display
5. Store storageId in customization state

**Convex Storage Usage:**

```typescript
// convex/files.ts
import { mutation } from "./_generated/server";

export const generateUploadUrl = mutation({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    
    return await ctx.storage.generateUploadUrl();
  },
});

export const getFileUrl = query({
  args: { storageId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.storage.getUrl(args.storageId);
  },
});
```

### 5.5 Mobile Considerations

**Touch Support:**

Fabric.js has built-in touch support, but we need to:
- Increase touch target sizes for handles
- Add pinch-to-zoom gesture for scaling
- Consider adding explicit rotate/scale buttons for mobile

**Responsive Canvas:**

```typescript
// Scale canvas to fit container
function resizeCanvas() {
  const container = containerRef.current;
  const ratio = Math.min(
    container.clientWidth / CANVAS_WIDTH,
    container.clientHeight / CANVAS_HEIGHT
  );
  
  canvas.setZoom(ratio);
  canvas.setDimensions({
    width: CANVAS_WIDTH * ratio,
    height: CANVAS_HEIGHT * ratio,
  });
}

useEffect(() => {
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  return () => window.removeEventListener('resize', resizeCanvas);
}, []);
```

---

## 6. Phase 4: Cart & Checkout

**Duration:** ~4-5 days
**Goal:** Working cart, checkout, and payment flow

### 6.1 Cart Implementation

**Real-time Cart:**

```typescript
// useCart hook
export function useCart() {
  const userId = useUserId();
  const items = useQuery(api.cart.getItems, { userId });
  const addItem = useMutation(api.cart.addItem);
  const updateQuantity = useMutation(api.cart.updateQuantity);
  const removeItem = useMutation(api.cart.removeItem);
  
  const total = useMemo(() => {
    if (!items) return 0;
    return items.reduce((sum, item) => sum + item.total, 0);
  }, [items]);
  
  return { items, total, addItem, updateQuantity, removeItem };
}
```

**Cart Persistence:**
- Stored in Convex (persists across devices)
- Requires sign-in (no guest cart)
- Real-time sync across tabs

### 6.2 Checkout Flow

**Address Form with Autocomplete:**

```typescript
// Using Photon API (free, no API key needed)
async function searchAddress(query: string) {
  const response = await fetch(
    `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=5&lang=en`
  );
  const data = await response.json();
  
  // Filter to US only
  return data.features
    .filter(f => f.properties.country === 'United States')
    .map(f => ({
      label: formatAddress(f),
      address: parsePhotonResult(f),
    }));
}
```

**Leaflet Map Preview:**

```typescript
// Simple marker on map to show selected address
function AddressMap({ lat, lng }) {
  return (
    <MapContainer center={[lat, lng]} zoom={15} style={{ height: 200 }}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Marker position={[lat, lng]} />
    </MapContainer>
  );
}
```

### 6.3 Stripe Integration

**Checkout Session Creation:**

```typescript
// convex/stripe.ts
import { action } from "./_generated/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const createCheckoutSession = action({
  args: {
    cartItems: v.array(cartItemSchema),
    shippingAddress: addressSchema,
    discountCode: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    
    // Create line items for Stripe
    const lineItems = args.cartItems.map(item => ({
      price_data: {
        currency: 'usd',
        unit_amount: item.unitPrice,
        product_data: {
          name: item.productName,
          description: formatConfiguration(item.selectedFields),
        },
      },
      quantity: item.quantity,
    }));
    
    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: lineItems,
      automatic_tax: { enabled: true },
      discounts: args.discountCode 
        ? [{ coupon: args.discountCode }] 
        : undefined,
      customer_email: identity.email,
      shipping_address_collection: {
        allowed_countries: ['US'],
      },
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/cart`,
      metadata: {
        userId: identity.subject,
        shippingAddress: JSON.stringify(args.shippingAddress),
      },
    });
    
    return { sessionId: session.id, url: session.url };
  },
});
```

**Webhook Handler:**

```typescript
// src/app/api/stripe-webhook/route.ts
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL);

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");
  
  let event: Stripe.Event;
  
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }
  
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    
    // Create order in Convex
    await convex.mutation(api.orders.createFromStripe, {
      stripeSessionId: session.id,
      userId: session.metadata.userId,
      shippingAddress: JSON.parse(session.metadata.shippingAddress),
      total: session.amount_total,
      taxAmount: session.total_details.amount_tax,
    });
  }
  
  if (event.type === "charge.refunded") {
    // Handle refund confirmation
  }
  
  return NextResponse.json({ received: true });
}
```

### 6.4 Discount Codes

**Validation Flow:**
1. User enters code
2. Client calls Stripe API to validate coupon
3. If valid, show discount amount
4. Apply to checkout session

**UI State:**
- Empty
- Validating (spinner)
- Valid (green check + amount)
- Invalid (red error)
- Applied (in summary)

---

## 7. Phase 5: User Dashboard

**Duration:** ~3-4 days
**Goal:** Orders history, saved designs with actions

### 7.1 Orders Implementation

**Query Pattern:**

```typescript
// convex/orders.ts
export const getMyOrders = query({
  args: {
    limit: v.optional(v.number()),
    cursor: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    
    return await ctx.db
      .query("orders")
      .withIndex("by_user", q => q.eq("userId", identity.subject))
      .order("desc")
      .paginate({ numItems: args.limit ?? 10, cursor: args.cursor });
  },
});
```

**Order Detail Page:**
- Show all items with configurations
- Show timeline of status changes
- Show payment summary

### 7.2 Saved Designs Implementation

**Reorder Flow:**

```typescript
async function handleReorder(design: SavedDesign) {
  // 1. Check if product still active
  const product = await getProduct(design.productId);
  if (!product?.isActive) {
    toast.error("This product is no longer available");
    return;
  }
  
  // 2. Add to cart with saved configuration
  await addToCart({
    productId: design.productId,
    quantity: 1,
    selectedFields: design.selectedFields,
    customization: design.customization,
  });
  
  // 3. Redirect to cart
  router.push("/cart");
}
```

**Duplicate Design:**

```typescript
async function handleDuplicate(design: SavedDesign) {
  await createDesign({
    ...design,
    name: `${design.name} (Copy)`,
    // Note: customization images use same storage IDs
    // This is fine - Convex storage is reference-counted
  });
  
  toast.success("Design duplicated");
}
```

---

## 8. Phase 6: Admin Panel

**Duration:** ~5-6 days
**Goal:** Full admin CRUD for products, orders management

### 8.1 Admin Authentication

**Middleware Protection:**

```typescript
// src/middleware.ts
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isAdminRoute = createRouteMatcher(["/admin(.*)"]);

export default clerkMiddleware(async (auth, request) => {
  if (isAdminRoute(request)) {
    const { userId, sessionClaims } = auth();
    
    // Check admin role (Option A: Clerk metadata)
    if (sessionClaims?.metadata?.role !== "admin") {
      return Response.redirect(new URL("/", request.url));
    }
    
    // Or Option B: Check Convex admins table
    // (Would need to call Convex from middleware)
  }
});
```

### 8.2 Product Management

**Dynamic Fields Editor:**

The key complexity is the field editor modal with nested options.

**State Management:**

```typescript
interface FieldEditorState {
  name: string;
  nameEs: string;
  fieldType: FieldType;
  isRequired: boolean;
  options: Array<{
    id: string; // temp ID for React keys
    label: string;
    labelEs: string;
    priceModifier: number;
  }>;
  // For number type
  min?: number;
  max?: number;
  step?: number;
}

function fieldEditorReducer(state: FieldEditorState, action: Action) {
  switch (action.type) {
    case 'SET_FIELD':
      return { ...state, [action.field]: action.value };
    case 'ADD_OPTION':
      return {
        ...state,
        options: [...state.options, { id: nanoid(), label: '', labelEs: '', priceModifier: 0 }],
      };
    case 'UPDATE_OPTION':
      return {
        ...state,
        options: state.options.map(opt =>
          opt.id === action.optionId ? { ...opt, [action.field]: action.value } : opt
        ),
      };
    case 'REMOVE_OPTION':
      return {
        ...state,
        options: state.options.filter(opt => opt.id !== action.optionId),
      };
    case 'REORDER_OPTIONS':
      return { ...state, options: action.options };
  }
}
```

### 8.3 Order Management

**Order Actions:**

```typescript
// convex/admin.ts
export const acceptOrder = mutation({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    
    const order = await ctx.db.get(args.orderId);
    if (!order) throw new Error("Order not found");
    if (order.status !== "pending") throw new Error("Order cannot be accepted");
    
    await ctx.db.patch(args.orderId, {
      status: "accepted",
      statusHistory: [
        ...order.statusHistory,
        {
          status: "accepted",
          timestamp: Date.now(),
          adminId: (await ctx.auth.getUserIdentity()).subject,
        },
      ],
      updatedAt: Date.now(),
    });
    
    // Send email
    await ctx.scheduler.runAfter(0, api.emails.sendOrderAccepted, {
      orderId: args.orderId,
    });
  },
});

export const cancelAndRefund = mutation({
  args: {
    orderId: v.id("orders"),
    reason: v.string(),
  },
  handler: async (ctx, args) => {
    await assertAdmin(ctx);
    
    const order = await ctx.db.get(args.orderId);
    if (!order) throw new Error("Order not found");
    if (order.status === "delivered" || order.status === "cancelled") {
      throw new Error("Order cannot be cancelled");
    }
    
    // Issue Stripe refund
    const refund = await ctx.runAction(api.stripe.issueRefund, {
      paymentIntentId: order.stripePaymentIntentId,
      amount: order.total,
    });
    
    await ctx.db.patch(args.orderId, {
      status: "cancelled",
      refundId: refund.id,
      refundAmount: order.total,
      refundReason: args.reason,
      statusHistory: [
        ...order.statusHistory,
        {
          status: "cancelled",
          timestamp: Date.now(),
          adminId: (await ctx.auth.getUserIdentity()).subject,
          note: args.reason,
        },
      ],
      updatedAt: Date.now(),
    });
    
    // Send email
    await ctx.scheduler.runAfter(0, api.emails.sendOrderCancelled, {
      orderId: args.orderId,
    });
  },
});
```

### 8.4 New Order Notifications

**Real-time Subscription:**

```typescript
// In admin dashboard
const pendingOrders = useQuery(api.admin.getPendingOrders);
const prevCount = useRef(pendingOrders?.length ?? 0);

useEffect(() => {
  if (pendingOrders && pendingOrders.length > prevCount.current) {
    // New order arrived
    playNotificationSound();
  }
  prevCount.current = pendingOrders?.length ?? 0;
}, [pendingOrders]);

function playNotificationSound() {
  const audio = new Audio('/sounds/notification.mp3');
  audio.play().catch(() => {
    // Autoplay might be blocked
  });
}
```

---

## 9. Phase 7: Emails & Notifications

**Duration:** ~2-3 days
**Goal:** All email templates working

### 9.1 Email Setup with Resend

**React Email Templates:**

```typescript
// emails/order-placed.tsx
import { Html, Body, Container, Text, Link } from "@react-email/components";

interface OrderPlacedEmailProps {
  customerName: string;
  orderNumber: string;
  items: Array<{ name: string; quantity: number; total: number }>;
  total: number;
}

export default function OrderPlacedEmail({
  customerName,
  orderNumber,
  items,
  total,
}: OrderPlacedEmailProps) {
  return (
    <Html>
      <Body style={main}>
        <Container style={container}>
          <Text style={heading}>Thank you for your order!</Text>
          <Text>Hi {customerName},</Text>
          <Text>Order Number: #{orderNumber}</Text>
          
          {items.map(item => (
            <Text key={item.name}>
              • {item.name} × {item.quantity} - ${(item.total / 100).toFixed(2)}
            </Text>
          ))}
          
          <Text style={totalStyle}>Total: ${(total / 100).toFixed(2)}</Text>
          
          <Link href={`${process.env.NEXT_PUBLIC_APP_URL}/dashboard/orders`}>
            View your order
          </Link>
        </Container>
      </Body>
    </Html>
  );
}
```

**Sending Emails from Convex:**

```typescript
// convex/emails.ts
import { action } from "./_generated/server";
import { Resend } from "resend";
import OrderPlacedEmail from "../emails/order-placed";

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendOrderPlaced = action({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    const order = await ctx.runQuery(api.orders.getById, { id: args.orderId });
    const user = await ctx.runQuery(api.users.getById, { id: order.userId });
    
    await resend.emails.send({
      from: "BoxTote <orders@boxtote.com>",
      to: user.email,
      subject: `Order #${order.orderNumber} Confirmed`,
      react: OrderPlacedEmail({
        customerName: user.firstName,
        orderNumber: order.orderNumber,
        items: order.items,
        total: order.total,
      }),
    });
  },
});
```

### 9.2 Manufacturer Email

**Include Downloadable Links:**

```typescript
// Generate signed URLs for image downloads
async function generateImageDownloadLinks(order: Order) {
  const links = [];
  
  for (const item of order.items) {
    if (item.customization?.images) {
      for (const img of item.customization.images) {
        const url = await ctx.storage.getUrl(img.fileId);
        links.push({
          itemName: item.productName,
          imageUrl: url,
        });
      }
    }
  }
  
  return links;
}
```

---

## 10. Phase 8: Polish & Launch

**Duration:** ~3-4 days
**Goal:** Production-ready application

### 10.1 i18n Finalization

**Checklist:**
- [ ] All UI strings extracted to JSON files
- [ ] Product names/descriptions have ES versions
- [ ] Dynamic field labels have ES versions
- [ ] Email templates have ES versions
- [ ] Error messages translated
- [ ] Date/number formatting uses locale

### 10.2 Responsive Design Pass

**Priority Fixes:**
1. Product grid columns (3→2→1)
2. Customization editor (modal→fullscreen on mobile)
3. Admin tables (table→cards on mobile)
4. Navigation (menu→hamburger)

### 10.3 Performance Optimization

**Checklist:**
- [ ] Images using Next.js Image component
- [ ] Lazy loading below-fold content
- [ ] Dynamic imports for heavy components (editor)
- [ ] Bundle analyzer check
- [ ] Lighthouse score > 90

### 10.4 Error Handling

**Global Error Boundary:**

```typescript
// src/app/error.tsx
"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h2>Something went wrong</h2>
      <button onClick={reset}>Try again</button>
    </div>
  );
}
```

### 10.5 Testing

**Minimum Coverage:**
- [ ] Price calculations (unit tests)
- [ ] Order state machine (unit tests)
- [ ] Auth flows (integration)
- [ ] Checkout flow (E2E)
- [ ] Admin order actions (E2E)

---

## 11. Integration Strategies

### 11.1 Clerk Integration

**Setup Complexity:** Low
**Time Estimate:** 2-3 hours

**Key Steps:**
1. Create Clerk application
2. Install `@clerk/nextjs`
3. Add ClerkProvider to layout
4. Configure Convex auth
5. Add middleware for protected routes

**Gotchas:**
- Clerk user ID format: `user_xxx`
- Need to sync Clerk webhook for user creation if storing user data in Convex
- Admin role via publicMetadata requires manual setup

### 11.2 Stripe Integration

**Setup Complexity:** Medium
**Time Estimate:** 1-2 days

**Key Steps:**
1. Create Stripe account (test mode)
2. Install `stripe` and `@stripe/stripe-js`
3. Create checkout session action
4. Set up webhook endpoint
5. Configure webhook in Stripe dashboard
6. Enable Stripe Tax
7. Create test coupons

**Gotchas:**
- Webhook signature verification is critical
- Test mode vs live mode keys
- Stripe Tax requires address first
- Coupons must be created in Stripe dashboard

### 11.3 Convex Integration

**Setup Complexity:** Low-Medium
**Time Estimate:** 1 day (schema + basic functions)

**Key Steps:**
1. `npx convex dev` to initialize
2. Define schema
3. Create queries/mutations
4. Set up Clerk auth integration
5. Configure file storage

**Gotchas:**
- Schema changes can require data migration
- Actions (API calls) vs mutations (database)
- File storage URLs expire (need to regenerate)

### 11.4 Resend Integration

**Setup Complexity:** Low
**Time Estimate:** 3-4 hours

**Key Steps:**
1. Create Resend account
2. Verify domain (for production)
3. Install `resend` and `@react-email/components`
4. Create email templates
5. Send from Convex actions

**Gotchas:**
- Domain verification for production
- Rate limits on free tier
- Email templates render differently in clients

---

## 12. Risk Mitigation

### 12.1 Technical Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| Fabric.js bundle size | Slower load | Lazy load editor component |
| Canvas mobile touch issues | Poor UX on mobile | Test early, add fallback controls |
| Stripe webhook failures | Lost orders | Implement retry logic, logging |
| File upload size limits | User frustration | Clear error messages, compression |

### 12.2 Integration Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| Clerk down | Can't sign in | Show appropriate error, cache sessions |
| Stripe down | Can't checkout | Show error, save cart for later |
| Convex down | App unusable | Show maintenance page |

### 12.3 Business Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| Refund abuse | Financial loss | Require admin approval |
| Large file uploads | Storage costs | Enforce limits, cleanup unused |
| Spam orders | Admin noise | Consider rate limiting |

---

## 13. Development Workflow

### 13.1 Git Branching Strategy

```
main
├── develop
│   ├── feature/product-listing
│   ├── feature/customization-editor
│   ├── feature/checkout
│   └── ...
└── hotfix/xxx
```

**Flow:**
1. Create feature branch from `develop`
2. Work on feature
3. PR to `develop`
4. Review + merge
5. When ready, PR `develop` to `main`
6. Deploy `main` to production

### 13.2 Environment Strategy

| Environment | Branch | Purpose |
|-------------|--------|---------|
| Local | Any | Development |
| Preview | PR branches | PR review |
| Staging | develop | Integration testing |
| Production | main | Live users |

### 13.3 Deployment Pipeline

**Vercel + Convex:**

1. Push to GitHub
2. Vercel auto-deploys (preview or production)
3. Convex functions deploy via `npx convex deploy`
4. Could automate Convex deploy in GitHub Actions

### 13.4 Code Review Checklist

- [ ] TypeScript compiles without errors
- [ ] No `any` types
- [ ] Auth checks in Convex functions
- [ ] Loading states for async operations
- [ ] Error handling for user actions
- [ ] Responsive design considered
- [ ] i18n strings added

---

## Timeline Summary

| Phase | Duration | Dependencies |
|-------|----------|--------------|
| 1. Foundation | 3-4 days | - |
| 2. Product Experience | 4-5 days | Phase 1 |
| 3. Customization Editor | 5-7 days | Phase 2 |
| 4. Cart & Checkout | 4-5 days | Phase 3 |
| 5. User Dashboard | 3-4 days | Phase 4 |
| 6. Admin Panel | 5-6 days | Phase 4 |
| 7. Emails | 2-3 days | Phase 5, 6 |
| 8. Polish & Launch | 3-4 days | All |
| **Total** | **~5-6 weeks** | |

**Note:** Phases 5 and 6 can run in parallel if multiple developers.

---

## Quick Reference Commands

```bash
# Development
npm run dev              # Start Next.js
npx convex dev          # Start Convex (separate terminal)

# Database
npx convex dashboard    # Open Convex dashboard
npx convex data         # View/edit data

# Deployment
npx convex deploy       # Deploy Convex functions
vercel                  # Deploy to Vercel

# Stripe
stripe listen --forward-to localhost:3000/api/stripe-webhook
# Forwards Stripe webhooks to local dev

# Testing
npm run test            # Run tests
npm run e2e             # Run E2E tests
```

---

> This plan is a living document. Update as implementation progresses and learnings emerge.
