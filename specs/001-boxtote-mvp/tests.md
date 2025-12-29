# BoxTote MVP - Test Documentation

## Overview

| Framework | Purpose | Test Location |
|-----------|---------|---------------|
| **Vitest** | Unit & Integration tests | `tests/unit/`, `tests/integration/` |
| **Playwright** | End-to-End tests | `tests/e2e/` |
| **ESLint** | Static analysis | Project-wide |
| **TypeScript** | Type checking | Project-wide |

### Quick Commands

```bash
npm run test           # Unit tests (watch mode)
npm run test:unit      # Unit tests (single run)
npm run test:coverage  # Unit tests + coverage report
npm run test:e2e       # E2E tests (headless)
npm run test:e2e:ui    # E2E tests (interactive UI)
npm run lint           # Static analysis
npm run format:check   # Code formatting check
```

---

## Test Types Reference

| Type | Description | When to Use | Framework |
|------|-------------|-------------|-----------|
| **Unit** | Test isolated functions/modules | Pure logic, utilities, state machines | Vitest |
| **Integration** | Test module interactions | Convex queries, API handlers | Vitest |
| **E2E** | Test complete user journeys | Critical paths, checkout, auth | Playwright |
| **Component** | Test React components in isolation | UI components, forms | Vitest + RTL |
| **Snapshot** | Detect unintended UI changes | Stable UI components | Vitest/Playwright |
| **Static** | Type & lint errors without running | All code changes | TypeScript/ESLint |
| **API/Contract** | Validate API request/response shapes | Convex mutations/queries | Vitest |
| **Performance** | Measure speed, bundle size, metrics | Pre-release validation | Lighthouse |

---

## Unit Tests

### `tests/unit/price.test.ts`
**Type:** Unit Testing
**Run:** `npm run test:unit`
**What:** Tests all price calculation functions in `src/lib/price.ts`

| Test Suite | Tests | Description |
|------------|-------|-------------|
| `calculateItemPrice` | 7 | Base price + modifiers × quantity |
| `formatPrice` | 5 | Cents → formatted USD string |
| `parsePriceToCents` | 8 | String input → cents integer |
| `calculateSubtotal` | 4 | Sum of item totals |
| `calculateTotal` | 4 | Subtotal + tax - discount |

<details>
<summary>Individual Test Cases</summary>

**calculateItemPrice()**
- ✓ calculates price with no modifiers
- ✓ calculates price with quantity
- ✓ calculates price with single modifier
- ✓ calculates price with multiple modifiers
- ✓ calculates price with modifiers and quantity
- ✓ handles zero base price
- ✓ handles negative modifiers (discounts)

**formatPrice()**
- ✓ formats cents to dollars with default locale
- ✓ formats cents with decimals
- ✓ formats zero
- ✓ formats large amounts
- ✓ formats small amounts

**parsePriceToCents()**
- ✓ parses dollar string to cents
- ✓ parses whole dollar string
- ✓ parses cents-only input
- ✓ parses with dollar sign
- ✓ parses with commas
- ✓ parses with spaces
- ✓ handles zero
- ✓ rounds to nearest cent

**calculateSubtotal()**
- ✓ calculates subtotal from single item
- ✓ calculates subtotal from multiple items
- ✓ handles empty array
- ✓ handles items with zero total

**calculateTotal()**
- ✓ calculates total with tax and no discount
- ✓ calculates total with discount and no tax
- ✓ calculates total with both tax and discount
- ✓ handles zero subtotal

</details>

---

### `tests/unit/order-state.test.ts`
**Type:** Unit Testing
**Run:** `npm run test:unit`
**What:** Tests order state machine transitions defined in `convex/orders.ts`

| Test Suite | Tests | Description |
|------------|-------|-------------|
| Valid Transitions | 6 | Allowed state changes |
| Invalid Transitions | 9 | Rejected state changes |
| Terminal States | 5 | States with no exits |
| Next States | 5 | Available transitions per state |
| Happy Path Flow | 1 | Complete order lifecycle |
| Cancellation Flow | 3 | Cancel from various states |
| Edge Cases | 3 | Unknown states handling |

<details>
<summary>State Machine Rules</summary>

```
pending ──→ accepted ──→ sent_to_manufacturer ──→ delivered
   │            │                │
   └──→ cancelled ←──────────────┘
```

**Valid Transitions:**
- `pending` → `accepted`, `cancelled`
- `accepted` → `sent_to_manufacturer`, `cancelled`
- `sent_to_manufacturer` → `delivered`, `cancelled`

**Terminal States:** `delivered`, `cancelled` (no further transitions)

</details>

---

## End-to-End Tests

### `tests/e2e/checkout-flow.spec.ts`
**Type:** E2E Testing
**Run:** `npm run test:e2e`
**What:** Tests the complete shopping journey from browsing to checkout

| Test Suite | Tests | Description |
|------------|-------|-------------|
| Checkout Flow | 5 | Product display, navigation, auth prompts |
| Cart Functionality | 1 | Empty cart display |
| Product Browsing | 2 | Filter by product type |
| Navigation | 3 | Page links, header/footer visibility |
| Responsive Design | 2 | Mobile menu, desktop nav |

<details>
<summary>Individual Test Cases</summary>

**Checkout Flow**
- ✓ should display products on the products page
- ✓ should navigate to product customization page
- ✓ should show sign-in prompt for unauthenticated users trying to access cart
- ✓ should redirect to sign-in when accessing checkout without auth
- ✓ should display language toggle in header

**Cart Functionality**
- ✓ should show empty cart message when cart is empty

**Product Browsing**
- ✓ should filter products by type (box)
- ✓ should load tote bag products

**Navigation**
- ✓ should navigate between pages correctly
- ✓ should display header on all public pages
- ✓ should display footer on all public pages

**Responsive Design**
- ✓ should display mobile menu on small screens (375×667)
- ✓ should display desktop navigation on large screens (1280×720)

</details>

---

### `tests/e2e/admin-orders.spec.ts`
**Type:** E2E Testing
**Run:** `npm run test:e2e`
**What:** Tests admin panel authentication and order management

| Test Suite | Tests | Status | Description |
|------------|-------|--------|-------------|
| Admin Order Management | 4 | Active | Auth redirect checks |
| Admin Dashboard UI | 1 | Active | Structure verification |
| Order Status Flow | 5 | Skipped | Requires auth setup |
| Order Filtering | 2 | Skipped | Requires auth setup |
| Product Management | 3 | Skipped | Requires auth setup |

<details>
<summary>Individual Test Cases</summary>

**Admin Order Management (Active)**
- ✓ should redirect non-authenticated users from /admin
- ✓ should redirect non-authenticated users from /admin/orders
- ✓ should redirect non-authenticated users from /admin/products
- ✓ should redirect non-authenticated users from /admin/settings

**Admin Dashboard UI**
- ✓ admin pages should have proper structure when accessed

**Order Status Flow (Skipped - needs auth)**
- ○ should display pending orders on dashboard
- ○ should allow accepting a pending order
- ○ should allow sending order to manufacturer
- ○ should allow marking order as delivered
- ○ should allow cancelling an order with reason

**Order Filtering (Skipped - needs auth)**
- ○ should filter orders by status
- ○ should paginate through orders

**Product Management (Skipped - needs auth)**
- ○ should display products list
- ○ should allow creating a new product
- ○ should allow editing product fields

</details>

---

## Test Fixtures

### `tests/fixtures/index.ts`
**Type:** Test Utilities
**What:** Factory functions for creating consistent mock data

| Factory | Creates | Usage |
|---------|---------|-------|
| `createProduct()` | Product fixture | Mock product data |
| `createProductField()` | Product field fixture | Size/color options |
| `createCartItem()` | Cart item fixture | Shopping cart items |
| `createOrder()` | Order fixture | Complete order with items |
| `createShippingAddress()` | Address fixture | US shipping address |
| `createSavedDesign()` | Design fixture | User saved designs |
| `createAdmin()` | Admin fixture | Admin user data |

**Usage Example:**
```typescript
import { createProduct, createOrder } from "@/tests/fixtures";

const product = createProduct({ name: "Custom Box", basePrice: 1500 });
const order = createOrder("user_123", { status: "accepted" });
```

---

## Static Testing

### TypeScript
**Type:** Static Testing
**Run:** `npx tsc --noEmit`
**What:** Type checking without compilation

- Catches type mismatches at compile time
- Validates Convex schema types
- Ensures props match component interfaces

### ESLint
**Type:** Static Testing
**Run:** `npm run lint`
**What:** Code quality and pattern enforcement

- Next.js best practices
- React hooks rules
- Import ordering
- Unused variable detection

---

## Integration Tests (Planned)

### `tests/integration/` (Empty)
**Type:** Integration Testing
**What:** Test Convex functions with mocked auth

**Recommended Tests:**
| Test File | What to Test |
|-----------|--------------|
| `cart.test.ts` | Add/remove/update cart items with user context |
| `orders.test.ts` | Order creation and status updates |
| `products.test.ts` | Product queries with field options |
| `auth.test.ts` | Admin permission checks |

---

## Performance Testing (Manual)

### Lighthouse Audit
**Type:** Performance Testing
**Run:** Chrome DevTools → Lighthouse tab
**Target:** Score > 90 for Performance, Accessibility, Best Practices

**Key Metrics:**
- First Contentful Paint (FCP) < 1.8s
- Largest Contentful Paint (LCP) < 2.5s
- Total Blocking Time (TBT) < 200ms
- Cumulative Layout Shift (CLS) < 0.1

### Bundle Analysis
**Type:** Performance Testing
**Run:** `npx @next/bundle-analyzer`
**What:** Analyze JavaScript bundle size

---

## API/Contract Testing (Planned)

### Convex Function Contracts
**Type:** API/Contract Testing
**What:** Validate mutation/query input/output shapes

**Recommended Tests:**
```typescript
// Example: Test order creation contract
it("createOrder accepts valid OrderInput", () => {
  const input = { items: [...], shippingAddress: {...} };
  expect(() => OrderInputSchema.parse(input)).not.toThrow();
});
```

---

## Component Testing (Planned)

### React Testing Library
**Type:** Component Testing
**What:** Test React components in isolation

**Priority Components:**
| Component | Test Focus |
|-----------|------------|
| `ProductCard` | Display, click handlers |
| `CartItem` | Quantity update, remove |
| `LanguageToggle` | Locale switching |
| `OrderStatusBadge` | Status display |

---

## Snapshot Testing (Planned)

### Visual Regression
**Type:** Snapshot Testing
**Run:** Playwright visual comparisons
**What:** Detect unintended UI changes

**Recommended Pages:**
- Homepage hero section
- Product grid layout
- Checkout form
- Order confirmation

---

## Test Coverage Summary

| Category | Files | Tests | Status |
|----------|-------|-------|--------|
| Unit Tests | 2 | 38 | ✅ Active |
| E2E Tests | 2 | 26 | ✅ Active (11 skipped) |
| Integration Tests | 0 | 0 | 📋 Planned |
| Component Tests | 0 | 0 | 📋 Planned |
| Snapshot Tests | 0 | 0 | 📋 Planned |
| Static Tests | - | - | ✅ Active (TSC/ESLint) |
| Performance Tests | - | - | 🔧 Manual |
| API/Contract Tests | 0 | 0 | 📋 Planned |

---

## Running All Tests

```bash
# Full test suite
npm run lint && npm run test:unit && npm run test:e2e

# With coverage
npm run test:coverage

# CI pipeline (example)
npm run lint
npm run test:unit
npm run test:e2e -- --reporter=github
```
