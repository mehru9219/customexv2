# Project Constitution: BoxTote E-Commerce Platform

> This document defines the non-negotiable principles, standards, and guidelines for building and maintaining the BoxTote e-commerce platform. Every decision—code, design, or architecture—must align with these principles.

---

## Table of Contents

1. [Core Mission](#1-core-mission)
2. [Code Quality Principles](#2-code-quality-principles)
3. [Testing Standards](#3-testing-standards)
4. [User Experience Principles](#4-user-experience-principles)
5. [Performance Requirements](#5-performance-requirements)
6. [Security Principles](#6-security-principles)
7. [Data Integrity Rules](#7-data-integrity-rules)
8. [Business Logic Constraints](#8-business-logic-constraints)
9. [Internationalization Standards](#9-internationalization-standards)
10. [Error Handling Philosophy](#10-error-handling-philosophy)

---

## 1. Core Mission

### 1.1 What We Build
A web application for selling customizable boxes and tote bags where:
- Customers configure products with admin-defined options
- Customers upload and position images on 2D product previews
- Admins dynamically create product options without code changes
- Orders flow through a clear lifecycle to manufacturer fulfillment

### 1.2 Guiding Values

| Value | Meaning |
|-------|---------|
| **Simplicity** | The simplest solution that works is the best solution |
| **Clarity** | Code should read like documentation |
| **Reliability** | Users trust us with their money and designs |
| **Maintainability** | Future developers should thank us, not curse us |

### 1.3 What We Do NOT Build
- Mobile-first design (responsive is enough)
- Real-time collaboration features
- Complex image editing (no filters, layers, effects)
- Inventory/stock management
- Multi-vendor marketplace
- Anything outside the defined scope

---

## 2. Code Quality Principles

### 2.1 Language & Framework Standards

```
Tech Stack (Non-Negotiable):
├── Next.js 14+ (App Router)
├── React 18+ with TypeScript (strict mode)
├── Convex (database + file storage)
├── Clerk (authentication)
├── Stripe (payments)
├── Tailwind CSS (styling)
└── Resend (emails)
```

### 2.2 TypeScript Rules

```typescript
// ✅ ALWAYS: Explicit types for function parameters and returns
function calculateTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price, 0);
}

// ❌ NEVER: Implicit any or untyped functions
function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.price, 0);
}
```

| Rule | Requirement |
|------|-------------|
| Strict mode | `"strict": true` in tsconfig |
| No `any` | Use `unknown` and narrow types |
| No `!` assertions | Handle null/undefined explicitly |
| Enums | Use `as const` objects instead |
| Return types | Explicit on all exported functions |

### 2.3 File & Folder Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (public)/           # Public routes (products, cart)
│   ├── (auth)/             # Auth routes (sign-in, sign-up)
│   ├── (dashboard)/        # Customer dashboard
│   └── (admin)/            # Admin panel
├── components/
│   ├── ui/                 # Reusable UI primitives (Button, Modal, Input)
│   ├── features/           # Feature-specific components (ProductCard, CartItem)
│   └── layouts/            # Layout components (Header, Footer, Sidebar)
├── convex/
│   ├── schema.ts           # Database schema (single source of truth)
│   ├── functions/          # Queries and mutations by domain
│   └── _generated/         # Auto-generated types
├── lib/
│   ├── utils.ts            # Pure utility functions
│   ├── constants.ts        # App-wide constants
│   └── validations.ts      # Zod schemas
├── hooks/                  # Custom React hooks
├── types/                  # Shared TypeScript types
└── i18n/                   # Translations (en.json, es.json)
```

### 2.4 Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Components | PascalCase | `ProductCard.tsx` |
| Hooks | camelCase with "use" prefix | `useCart.ts` |
| Utilities | camelCase | `formatPrice.ts` |
| Constants | SCREAMING_SNAKE_CASE | `MAX_IMAGES = 5` |
| Types/Interfaces | PascalCase | `type CartItem = {...}` |
| Database tables | camelCase plural | `products`, `cartItems` |
| API routes | kebab-case | `/api/stripe-webhook` |
| CSS classes | Tailwind utilities only | No custom CSS files |

### 2.5 Component Rules

```typescript
// ✅ CORRECT: Single responsibility, typed props, named export
interface ProductCardProps {
  product: Product;
  onAddToCart: (productId: string) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  return (/* JSX */);
}

// ❌ WRONG: Default export, inline types, multiple responsibilities
export default function ProductCard({ product, onAddToCart, user, cart, ... }) {
  // Does too many things
}
```

| Rule | Description |
|------|-------------|
| Single responsibility | One component = one purpose |
| Props interface | Always define and export |
| Named exports | No default exports for components |
| Max 150 lines | Split if larger |
| No inline styles | Tailwind only |
| No business logic | Keep in hooks or server functions |

### 2.6 Convex Rules

```typescript
// ✅ CORRECT: Typed, validated, single-purpose mutation
export const addToCart = mutation({
  args: {
    productId: v.id("products"),
    quantity: v.number(),
    selectedFields: v.array(selectedFieldSchema),
    customization: v.optional(customizationSchema),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    
    // Single clear purpose
    return await ctx.db.insert("cartItems", {
      userId: identity.subject,
      ...args,
      createdAt: Date.now(),
    });
  },
});
```

| Rule | Description |
|------|-------------|
| Always validate args | Use Convex validators |
| Always check auth | First line in protected mutations |
| Return minimal data | Only what the client needs |
| One operation per function | Split complex operations |
| Use transactions | For multi-table updates |

---

## 3. Testing Standards

### 3.1 Testing Pyramid

```
        ┌───────────┐
        │   E2E     │  ← Critical user flows only (5-10 tests)
        │  Tests    │
        ├───────────┤
        │Integration│  ← API + database interactions (20-30 tests)
        │  Tests    │
        ├───────────┤
        │   Unit    │  ← Business logic, utilities (50+ tests)
        │  Tests    │
        └───────────┘
```

### 3.2 What MUST Be Tested

| Category | Must Test | Examples |
|----------|-----------|----------|
| **Money calculations** | 100% coverage | Price modifiers, totals, tax, discounts |
| **Order state machine** | All transitions | pending→accepted, accepted→cancelled |
| **Customization logic** | Core flows | Image limits, position bounds |
| **Auth guards** | All protected routes | Admin-only, user-only |
| **Stripe webhooks** | All event types | checkout.completed, refund.created |
| **Form validations** | All user inputs | Address, quantities, file types |

### 3.3 What Can Skip Tests

- Pure UI components (visual only)
- Third-party library wrappers
- Static content pages
- Development utilities

### 3.4 Test Naming Convention

```typescript
// Pattern: describe("Unit", () => it("should [expected behavior] when [condition]"))

describe("calculateTotal", () => {
  it("should return base price when no modifiers selected", () => {});
  it("should add positive price modifiers correctly", () => {});
  it("should subtract negative price modifiers correctly", () => {});
  it("should multiply by quantity", () => {});
  it("should return 0 for empty cart", () => {});
});

describe("Order State Machine", () => {
  it("should transition from pending to accepted", () => {});
  it("should not allow transition from delivered to pending", () => {});
  it("should trigger refund when transitioning to cancelled", () => {});
});
```

### 3.5 E2E Critical Paths (Must Have)

```
1. Guest → Browse → View Product → (blocked at checkout)
2. User → Configure Product → Add Images → Add to Cart → Checkout → Success
3. User → Skip Customization (warning) → Checkout → Success
4. User → Save Design → Dashboard → Reorder → Checkout
5. Admin → View Order → Accept → Send to Manufacturer → Mark Delivered
6. Admin → View Order → Cancel → Verify Refund Issued
7. Admin → Create Product → Add Dynamic Fields → Verify on Frontend
```

### 3.6 Test Data Principles

```typescript
// ✅ Use factories for consistent test data
const createMockProduct = (overrides?: Partial<Product>): Product => ({
  _id: "product_123" as Id<"products">,
  name: "Test Box",
  type: "box",
  basePrice: 1000, // $10.00 in cents
  isActive: true,
  ...overrides,
});

// ❌ Don't hardcode random values throughout tests
const product = { _id: "abc", name: "Box", price: 999, ... };
```

---

## 4. User Experience Principles

### 4.1 Core UX Values

| Principle | Implementation |
|-----------|----------------|
| **No surprises** | Actions do exactly what labels say |
| **Always recoverable** | User can undo, go back, or escape |
| **Instant feedback** | Loading states, success confirmations |
| **Progressive disclosure** | Show complexity only when needed |
| **Mobile functional** | Not optimized, but fully usable |

### 4.2 Loading States (Mandatory)

Every async action MUST show a loading state:

```typescript
// ✅ CORRECT: Clear loading feedback
<Button disabled={isLoading}>
  {isLoading ? "Adding..." : "Add to Cart"}
</Button>

// Also acceptable: Skeleton loaders for data fetching
{isLoading ? <ProductCardSkeleton /> : <ProductCard product={product} />}
```

| Action | Loading State |
|--------|---------------|
| Page load | Skeleton or spinner |
| Form submit | Button disabled + loading text |
| Image upload | Progress indicator |
| Checkout | Full-page loading with message |
| Delete action | Confirm dialog with loading |

### 4.3 Error States (Mandatory)

Every error MUST be:
1. Human-readable (not technical)
2. Actionable (what can user do?)
3. Recoverable (retry option or alternative)

```typescript
// ✅ Good error message
"We couldn't process your payment. Please check your card details and try again."

// ❌ Bad error message  
"Error: stripe_card_declined_insufficient_funds"
```

### 4.4 Confirmation Dialogs (Required For)

| Action | Confirmation Required? |
|--------|----------------------|
| Delete saved design | ✅ Yes |
| Remove cart item | ❌ No (undo option instead) |
| Cancel order (admin) | ✅ Yes + reason input |
| Clear customization | ✅ Yes |
| Leave page with unsaved work | ✅ Yes (browser prompt) |

### 4.5 Toast Notifications

```
Use toasts for:
├── Success confirmations ("Added to cart")
├── Background completions ("Design saved")
└── Non-blocking errors ("Image too large")

Do NOT use toasts for:
├── Critical errors (use inline or modal)
├── Required user decisions (use modal)
└── Form validation errors (use inline)
```

### 4.6 Customization Editor UX

```
Box Net Canvas:
├── Face labels: 20% opacity, uppercase, centered
├── Face labels: Font size scales with canvas size
├── Drop zone: Entire canvas accepts image drops
├── Images: Minimum 50px, maximum 100% of canvas
├── Images: Rotation snaps at 0°, 90°, 180°, 270°
├── Delete: X button appears on image hover/tap
└── Limit: Clear "2/5 images" counter

Tote Bag Canvas:
├── Default: Front only visible
├── Toggle: Radio buttons for "Front" / "Front + Back"
├── Same image rules as box
└── Separate image lists per side
```

### 4.7 Form UX Standards

| Rule | Implementation |
|------|----------------|
| Label every input | Above input, always visible |
| Show required fields | Asterisk or "(required)" |
| Validate on blur | Not on every keystroke |
| Show errors inline | Below the input, red text |
| Preserve input on error | Never clear form on failure |
| Autofocus first field | On page/modal open |
| Tab order | Logical, top-to-bottom |

### 4.8 Responsive Breakpoints

```css
/* Desktop-first approach */
Default: Desktop (1024px+)
md: Tablet (768px - 1023px)
sm: Mobile (< 768px)
```

| Component | Desktop | Mobile |
|-----------|---------|--------|
| Product grid | 3-4 columns | 1-2 columns |
| Customization popup | Large modal | Full-screen |
| Navigation | Horizontal menu | Hamburger menu |
| Admin tables | Full tables | Stacked cards |
| Forms | 2 columns where logical | Single column |

---

## 5. Performance Requirements

### 5.1 Core Web Vitals Targets

| Metric | Target | Maximum |
|--------|--------|---------|
| LCP (Largest Contentful Paint) | < 2.0s | < 2.5s |
| FID (First Input Delay) | < 50ms | < 100ms |
| CLS (Cumulative Layout Shift) | < 0.05 | < 0.1 |
| TTFB (Time to First Byte) | < 200ms | < 400ms |

### 5.2 Image Optimization Rules

```typescript
// ✅ ALWAYS use Next.js Image component
import Image from "next/image";

<Image
  src={product.image}
  alt={product.name}
  width={400}
  height={400}
  loading="lazy" // Default for below-fold
  priority={isHero} // True for above-fold
/>

// ❌ NEVER use raw img tags
<img src={product.image} />
```

| Rule | Requirement |
|------|-------------|
| Format | WebP with JPEG fallback |
| Product images | Max 800x800px, < 200KB |
| Customization uploads | Max 10MB (validated) |
| Thumbnails | Max 200x200px, < 50KB |
| Lazy loading | All below-fold images |
| Priority loading | Hero images, first product |

### 5.3 Bundle Size Limits

| Bundle | Maximum Size |
|--------|-------------|
| Initial JS | < 150KB (gzipped) |
| Per-route JS | < 50KB (gzipped) |
| Total CSS | < 50KB (gzipped) |
| Largest chunk | < 100KB (gzipped) |

### 5.4 Code Splitting Rules

```typescript
// ✅ Lazy load heavy components
const CustomizationEditor = dynamic(
  () => import("@/components/features/CustomizationEditor"),
  { loading: () => <EditorSkeleton /> }
);

// ✅ Lazy load admin-only routes
// (Automatic with Next.js App Router)

// ❌ Don't lazy load small, frequently-used components
// (e.g., Button, Input, ProductCard)
```

### 5.5 Database Query Rules

```typescript
// ✅ Index frequently queried fields
// In Convex schema:
export default defineSchema({
  orders: defineTable({
    userId: v.string(),
    status: v.string(),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["status"])
    .index("by_user_status", ["userId", "status"]),
});

// ✅ Paginate list queries
export const listOrders = query({
  args: { 
    limit: v.optional(v.number()),
    cursor: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("orders")
      .order("desc")
      .paginate({ numItems: args.limit ?? 20, cursor: args.cursor });
  },
});
```

| Rule | Requirement |
|------|-------------|
| Pagination | Max 20 items per request |
| Indexes | On all filtered/sorted fields |
| Select fields | Only fetch needed fields |
| No N+1 queries | Batch related data fetches |

### 5.6 Caching Strategy

```
Static Assets (images, fonts):
└── Cache-Control: public, max-age=31536000, immutable

API Responses:
├── Product list: Cache 5 minutes (revalidate on mutation)
├── Single product: Cache 5 minutes (revalidate on mutation)
├── User cart: No cache (real-time)
└── Orders: No cache (real-time)

Pages:
├── Homepage: ISR, revalidate every 60 seconds
├── Product pages: ISR, revalidate every 60 seconds
└── Dashboard pages: No cache (dynamic)
```

---

## 6. Security Principles

### 6.1 Authentication Rules

```typescript
// ✅ ALWAYS verify auth in Convex functions
export const getMyOrders = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    
    return await ctx.db
      .query("orders")
      .filter((q) => q.eq(q.field("userId"), identity.subject))
      .collect();
  },
});

// ✅ ALWAYS check admin role for admin functions
export const updateOrderStatus = mutation({
  args: { orderId: v.id("orders"), status: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");
    
    const isAdmin = await checkIsAdmin(ctx, identity.subject);
    if (!isAdmin) throw new Error("Forbidden");
    
    // ... proceed
  },
});
```

### 6.2 Input Validation Rules

| Input | Validation |
|-------|------------|
| Email | Valid format + Clerk handles |
| Prices | Positive integers (cents) |
| Quantities | Positive integers, max 100 |
| Image files | PNG/JPG only, max 10MB |
| Text fields | Max length, sanitize HTML |
| IDs | Valid Convex ID format |
| Addresses | US only, validated format |

### 6.3 File Upload Security

```typescript
// ✅ Validate on client AND server
const ALLOWED_TYPES = ["image/png", "image/jpeg"];
const MAX_SIZE = 10 * 1024 * 1024; // 10MB

// Client-side (UX feedback)
function validateFile(file: File): boolean {
  if (!ALLOWED_TYPES.includes(file.type)) return false;
  if (file.size > MAX_SIZE) return false;
  return true;
}

// Server-side (security - in Convex)
export const uploadImage = mutation({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, args) => {
    const metadata = await ctx.storage.getMetadata(args.storageId);
    if (!metadata) throw new Error("File not found");
    if (!ALLOWED_TYPES.includes(metadata.contentType)) {
      await ctx.storage.delete(args.storageId);
      throw new Error("Invalid file type");
    }
    if (metadata.size > MAX_SIZE) {
      await ctx.storage.delete(args.storageId);
      throw new Error("File too large");
    }
    // ... proceed
  },
});
```

### 6.4 Stripe Security

| Rule | Implementation |
|------|----------------|
| Webhook verification | Always verify Stripe signatures |
| No client-side prices | Calculate totals on server |
| Idempotency keys | For all Stripe API calls |
| Store Stripe IDs | Never store full card details |
| Handle all webhook events | Especially failed payments |

---

## 7. Data Integrity Rules

### 7.1 Price Calculations

```typescript
// ✅ ALL prices in cents (integers)
const basePrice = 1000; // $10.00
const modifier = 500;   // $5.00
const total = 1500;     // $15.00

// ✅ Calculate on server, never trust client
export const calculateOrderTotal = (items: CartItem[]): number => {
  return items.reduce((total, item) => {
    const itemPrice = item.basePrice + 
      item.modifiers.reduce((sum, m) => sum + m.priceModifier, 0);
    return total + (itemPrice * item.quantity);
  }, 0);
};

// ❌ NEVER do floating point math
const total = 10.00 + 5.00; // Risk: 15.000000000001
```

### 7.2 Order Data Snapshots

When an order is placed, SNAPSHOT all data at that moment:

```typescript
// ✅ CORRECT: Order contains full snapshot
const order = {
  items: [{
    productId: "123",
    productName: "Medium Box",           // Snapshot
    productType: "box",                  // Snapshot
    unitPrice: 1500,                     // Snapshot (not reference)
    selectedFields: [
      { fieldName: "Size", value: "Medium", priceModifier: 500 }
    ],                                   // Snapshot
    customization: { ... },              // Snapshot
  }],
  total: 1500,                           // Calculated at order time
};

// ❌ WRONG: Order references current product data
const order = {
  items: [{
    productId: "123",                    // Reference only - bad!
    quantity: 1,
  }],
};
```

### 7.3 Order State Machine

```
VALID TRANSITIONS ONLY:

pending ────────→ accepted
    │                │
    │                ├──→ sent_to_manufacturer ──→ delivered
    │                │
    └────────────────┴──→ cancelled (refund issued)

INVALID (must throw error):
- delivered → anything
- cancelled → anything  
- accepted → pending
- sent_to_manufacturer → accepted
```

```typescript
const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["accepted", "cancelled"],
  accepted: ["sent_to_manufacturer", "cancelled"],
  sent_to_manufacturer: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return VALID_TRANSITIONS[from].includes(to);
}
```

### 7.4 Customization Limits

| Constraint | Value | Enforcement |
|------------|-------|-------------|
| Max images per product | 5 | Client + Server |
| Max image size | 10MB | Client + Server |
| Allowed formats | PNG, JPG | Client + Server |
| Image position X | 0% - 100% | Server |
| Image position Y | 0% - 100% | Server |
| Image scale | 10% - 200% | Server |
| Image rotation | 0 - 359 degrees | Server |

---

## 8. Business Logic Constraints

### 8.1 Product Rules

| Rule | Constraint |
|------|------------|
| Product types | Only "box" or "tote_bag" |
| Base price | Must be > 0 |
| Active products | Only active shown to customers |
| Delete product | Soft delete only (mark inactive) |
| Product with orders | Cannot be deleted |

### 8.2 Dynamic Fields Rules

| Rule | Constraint |
|------|------------|
| Field types | select, multiselect, collapsible, checkbox, number |
| Required fields | Must have value before checkout |
| Price modifiers | Can be positive, negative, or zero |
| Display order | Determines render sequence |
| Delete field | Soft delete (orders preserve snapshot) |

### 8.3 Cart Rules

| Rule | Constraint |
|------|------------|
| Quantity | 1-100 per item |
| Cart expiry | Never (persistent until checkout or delete) |
| Guest cart | Not allowed (must sign in) |
| Inactive product | Remove from cart, notify user |
| Price changes | Recalculate on checkout |

### 8.4 Checkout Rules

| Rule | Constraint |
|------|------------|
| Minimum order | None (can order 1 item) |
| Shipping | US addresses only |
| Payment | Stripe only |
| Tax | Stripe Tax (automatic) |
| Discounts | Stripe Coupons |
| Empty cart | Block checkout |

### 8.5 Saved Designs Rules

| Rule | Constraint |
|------|------------|
| Max saved designs | 50 per user |
| Design includes | Full configuration + customization |
| Reorder | Creates new cart item, goes to checkout |
| Duplicate | Creates copy with "(Copy)" suffix |
| Delete | Hard delete (no recovery) |
| Inactive product | Show warning, block reorder |

### 8.6 Admin Rules

| Rule | Constraint |
|------|------------|
| Admin detection | Clerk metadata or Convex role table |
| Order accept | Triggers customer email |
| Order cancel | Triggers Stripe refund + customer email |
| Send to manufacturer | Triggers manufacturer email + customer email |
| Mark delivered | Triggers customer email |
| Edit order | Not allowed (cancel and reorder) |

---

## 9. Internationalization Standards

### 9.1 Supported Languages

```
├── English (en) - Default
└── Spanish (es)
```

### 9.2 What Gets Translated

| Translatable | Examples |
|--------------|----------|
| UI strings | Buttons, labels, messages |
| Product names | Via `name` + `nameEs` fields |
| Product descriptions | Via `description` + `descriptionEs` |
| Dynamic field labels | Via `name` + `nameEs` |
| Field options | Via `label` + `labelEs` |
| Email templates | Separate templates per language |
| Error messages | All user-facing errors |

### 9.3 What Does NOT Get Translated

| Not Translated | Reason |
|----------------|--------|
| Order numbers | Identifiers |
| Prices | Numbers (but format locale-aware) |
| Dates | Format locale-aware, don't translate |
| Admin panel | English only (internal tool) |
| Logs | English only (debugging) |

### 9.4 Translation Format

```json
// en.json
{
  "common": {
    "add_to_cart": "Add to Cart",
    "checkout": "Checkout"
  },
  "product": {
    "customize": "Customize Your {productType}",
    "images_count": "{count, plural, one {# image} other {# images}}"
  },
  "errors": {
    "image_too_large": "Image must be smaller than 10MB"
  }
}

// es.json
{
  "common": {
    "add_to_cart": "Añadir al Carrito",
    "checkout": "Pagar"
  },
  "product": {
    "customize": "Personaliza Tu {productType}",
    "images_count": "{count, plural, one {# imagen} other {# imágenes}}"
  },
  "errors": {
    "image_too_large": "La imagen debe ser menor de 10MB"
  }
}
```

### 9.5 Currency & Number Formatting

```typescript
// ✅ Use Intl for locale-aware formatting
function formatPrice(cents: number, locale: string): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

formatPrice(1500, "en-US"); // "$15.00"
formatPrice(1500, "es-ES"); // "15,00 $"
```

---

## 10. Error Handling Philosophy

### 10.1 Error Categories

```typescript
// Define error types
enum ErrorType {
  VALIDATION = "VALIDATION",       // User input error
  AUTH = "AUTH",                   // Authentication/authorization
  NOT_FOUND = "NOT_FOUND",         // Resource doesn't exist
  CONFLICT = "CONFLICT",           // Business rule violation
  EXTERNAL = "EXTERNAL",           // Third-party service (Stripe, email)
  INTERNAL = "INTERNAL",           // Unexpected server error
}
```

### 10.2 Error Handling by Type

| Type | User Message | Log Level | Retry? |
|------|--------------|-----------|--------|
| VALIDATION | Specific field error | None | No |
| AUTH | "Please sign in" / "Access denied" | Warn | No |
| NOT_FOUND | "Item not found" | Warn | No |
| CONFLICT | Specific business rule | Info | No |
| EXTERNAL | "Service temporarily unavailable. Please try again." | Error | Yes |
| INTERNAL | "Something went wrong. Please try again." | Error | Yes |

### 10.3 Error Response Format

```typescript
// Consistent error structure
interface AppError {
  type: ErrorType;
  message: string;        // User-friendly
  field?: string;         // For validation errors
  code?: string;          // For programmatic handling
  retryable: boolean;
}

// Example responses
const validationError: AppError = {
  type: "VALIDATION",
  message: "Please enter a valid ZIP code",
  field: "zipCode",
  retryable: false,
};

const stripeError: AppError = {
  type: "EXTERNAL",
  message: "Payment processing is temporarily unavailable. Please try again in a few minutes.",
  code: "STRIPE_UNAVAILABLE",
  retryable: true,
};
```

### 10.4 Error Boundaries

```typescript
// ✅ Wrap route segments in error boundaries
// app/(public)/products/[id]/error.tsx
"use client";

export default function ProductError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div>
      <h2>Something went wrong loading this product</h2>
      <button onClick={reset}>Try again</button>
    </div>
  );
}
```

### 10.5 Logging Standards

```typescript
// ✅ Structured logging
logger.error("Order creation failed", {
  orderId: null,
  userId: user.id,
  error: error.message,
  stack: error.stack,
  context: {
    cartItems: cart.items.length,
    total: cart.total,
  },
});

// ❌ Unstructured logging
console.log("Error: " + error.message);
```

---

## Summary Checklist

Before any PR merge, verify:

### Code Quality
- [ ] TypeScript strict mode passes
- [ ] No `any` types
- [ ] Components under 150 lines
- [ ] Convex functions validate args and auth
- [ ] Named exports only

### Testing
- [ ] Money calculations have unit tests
- [ ] Order state transitions have unit tests
- [ ] Critical user flows have E2E tests
- [ ] No tests use hardcoded magic values

### UX
- [ ] All async actions have loading states
- [ ] All errors are human-readable
- [ ] Destructive actions have confirmations
- [ ] Forms validate on blur

### Performance
- [ ] Images use Next.js Image component
- [ ] Below-fold content lazy loads
- [ ] Lists are paginated
- [ ] No N+1 queries

### Security
- [ ] All Convex functions check auth
- [ ] Admin functions check admin role
- [ ] File uploads validated on server
- [ ] Stripe webhooks verify signatures

### Data Integrity
- [ ] Prices in cents (integers)
- [ ] Orders snapshot all data
- [ ] State transitions follow state machine
- [ ] Customization limits enforced server-side

---

## Document Version

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2024-12 | Initial constitution |

> This document is the source of truth. When in doubt, refer here. If something isn't covered, propose an amendment through PR review.
