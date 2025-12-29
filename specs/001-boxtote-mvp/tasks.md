# Tasks: BoxTote E-Commerce Platform MVP

**Input**: Design documents from `/specs/001-boxtote-mvp/`
**Prerequisites**: plan.md, spec.md, data-model.md, contracts/, research.md, quickstart.md

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1-US9)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure per quickstart.md

- [x] T001 Create Next.js 14 project with TypeScript, Tailwind, ESLint, App Router, src directory
- [x] T002 [P] Install core dependencies: convex, @clerk/nextjs, stripe, @stripe/stripe-js
- [x] T003 [P] Install UI dependencies: clsx, tailwind-merge, lucide-react, sonner
- [x] T004 [P] Install form dependencies: zod, react-hook-form, @hookform/resolvers
- [x] T005 [P] Install email dependencies: resend, @react-email/components
- [x] T006 [P] Install canvas dependencies: fabric, @types/fabric
- [x] T007 [P] Install i18n dependencies: next-intl
- [x] T008 [P] Install dev dependencies: prettier, prettier-plugin-tailwindcss, vitest, @testing-library/react, playwright
- [x] T009 Initialize Convex with `npx convex dev` and create convex/ directory
- [x] T010 [P] Create .env.local with all environment variable placeholders per quickstart.md
- [x] T011 Create project directory structure per plan.md in src/app/, src/components/, src/lib/, src/hooks/, src/types/, src/i18n/
- [x] T012 [P] Create tests/ directory structure: tests/unit/, tests/integration/, tests/e2e/
- [x] T013 [P] Create emails/ directory for React email templates
- [x] T014 Configure tsconfig.json with strict mode enabled

**Checkpoint**: Project skeleton created, all dependencies installed

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Database Schema

- [x] T015 Create convex/schema.ts with products table per data-model.md
- [x] T016 [P] Add productFields table to convex/schema.ts per data-model.md
- [x] T017 [P] Add cartItems table to convex/schema.ts per data-model.md
- [x] T018 [P] Add orders table with status history per data-model.md
- [x] T019 [P] Add savedDesigns table to convex/schema.ts per data-model.md
- [x] T020 [P] Add admins and adminSettings tables to convex/schema.ts per data-model.md
- [x] T021 Run `npx convex dev` to push schema and generate types

### Authentication Setup

- [x] T022 Create convex/auth.config.ts for Clerk JWT integration
- [x] T023 Create src/components/providers/convex-provider.tsx with ConvexProvider wrapper
- [x] T024 Update src/app/layout.tsx with ClerkProvider and ConvexClientProvider per quickstart.md
- [x] T025 Create src/app/(auth)/sign-in/[[...sign-in]]/page.tsx with Clerk SignIn component
- [x] T026 [P] Create src/app/(auth)/sign-up/[[...sign-up]]/page.tsx with Clerk SignUp component
- [x] T027 Create src/middleware.ts with Clerk middleware for protected routes
- [x] T028 Create convex/auth.ts with isAdmin query and assertAdmin helper function

### Base UI Components

- [x] T029 Create src/components/ui/button.tsx with variants: primary, secondary, outline, ghost, danger
- [x] T030 [P] Create src/components/ui/input.tsx with validation state styling
- [x] T031 [P] Create src/components/ui/select.tsx for dropdown selection
- [x] T032 [P] Create src/components/ui/modal.tsx with backdrop and animations
- [x] T033 [P] Create src/components/ui/skeleton.tsx for loading states
- [x] T034 [P] Create src/lib/utils.ts with cn() helper for className merging
- [x] T035 [P] Create src/lib/constants.ts with MAX_IMAGES, MAX_FILE_SIZE, ALLOWED_FILE_TYPES
- [x] T036 Configure Sonner toast provider in src/app/layout.tsx

### Layout Components

- [x] T037 Create src/components/layouts/header.tsx with logo, nav, language toggle, auth buttons, cart badge
- [x] T038 [P] Create src/components/layouts/footer.tsx with links and copyright
- [x] T039 Create src/app/(public)/layout.tsx with Header and Footer
- [x] T040 [P] Create src/app/globals.css with Tailwind base styles

### Shared Utilities

- [x] T041 Create src/lib/price.ts with calculateItemPrice and formatPrice functions (cents-based)
- [x] T042 [P] Create src/lib/validations.ts with Zod schemas for address, quantity, file validation
- [x] T043 [P] Create src/types/index.ts with shared TypeScript types from data-model.md

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 8 - Authentication & Authorization (Priority: P1) 🎯 MVP

**Goal**: Users can sign in/up and access protected routes; admins can access admin panel

**Independent Test**: Sign up, sign in, access protected routes, verify admin-only routes blocked for regular users

### Implementation for US8

- [x] T044 [US8] Create convex/admins.ts with queries: isAdmin, getCurrentUser per convex-api.md
- [x] T045 [US8] Add admin check to src/middleware.ts for /admin/* routes
- [ ] T046 [US8] Create seed script in convex to add first admin user
- [ ] T047 [US8] Test sign-in flow redirects to intended destination
- [ ] T048 [US8] Test admin route protection blocks non-admin users

**Checkpoint**: Authentication and authorization fully functional

---

## Phase 4: User Story 1 - Guest Product Browsing (Priority: P1) 🎯 MVP

**Goal**: Visitors can browse and view products without signing in

**Independent Test**: Navigate to site, view homepage, browse catalog, view product details without authentication

### Implementation for US1

- [x] T049 [US1] Create convex/products.ts with list query (activeOnly filter) per convex-api.md
- [x] T050 [P] [US1] Create convex/products.ts get query (product + fields) per convex-api.md
- [x] T051 [P] [US1] Create convex/products.ts getFeatured query (max 4 items) per convex-api.md
- [x] T052 [US1] Create convex/productFields.ts with listByProduct query per convex-api.md
- [x] T053 [US1] Create src/components/features/product-card.tsx with image, name, price display
- [x] T054 [US1] Create src/app/(public)/page.tsx homepage with hero section and featured products
- [x] T055 [US1] Create src/app/(public)/products/page.tsx with product grid and type filter (Boxes/Tote Bags)
- [x] T056 [US1] Create src/app/(public)/products/[id]/page.tsx with product details and image gallery
- [x] T057 [US1] Add skeleton loading states to product listing and detail pages
- [x] T058 [US1] Implement filter state persistence in URL query params (?type=box)
- [x] T059 [US1] Add empty state messaging when no products match filter

**Checkpoint**: Product browsing fully functional for guests

---

## Phase 5: User Story 2 - Product Configuration & Customization (Priority: P1) 🎯 MVP

**Goal**: Customers can configure product options and add custom images

**Independent Test**: Sign in, select product, configure options, upload images, position on canvas, save configuration

### Dynamic Fields Rendering

- [x] T060 [US2] Create src/components/features/product-configurator.tsx container component
- [x] T061 [P] [US2] Create src/components/features/fields/select-field.tsx for dropdown type
- [x] T062 [P] [US2] Create src/components/features/fields/button-group-field.tsx for button group type
- [x] T063 [P] [US2] Create src/components/features/fields/multiselect-field.tsx for multiselect type
- [x] T064 [P] [US2] Create src/components/features/fields/collapsible-field.tsx for collapsible type
- [x] T065 [P] [US2] Create src/components/features/fields/checkbox-field.tsx for checkbox type
- [x] T066 [P] [US2] Create src/components/features/fields/number-field.tsx with min/max/step
- [x] T067 [US2] Create src/hooks/use-product-config.ts for field state management and price calculation
- [x] T068 [US2] Implement real-time price update display as options are selected
- [x] T069 [US2] Add required field validation with inline error display

### Customization Editor

- [x] T070 [US2] Create convex/files.ts with generateUploadUrl mutation per convex-api.md
- [x] T071 [P] [US2] Create convex/files.ts getUrl query per convex-api.md
- [x] T072 [US2] Create src/components/features/customization-editor.tsx modal container
- [x] T073 [US2] Create src/hooks/use-customization.ts for canvas state management
- [x] T074 [US2] Implement Fabric.js canvas initialization in customization-editor.tsx
- [x] T075 [US2] Create box net canvas layout with 6 face labels (TOP, LEFT, FRONT, RIGHT, BACK, BOTTOM) at 20% opacity
- [x] T076 [US2] Create tote bag canvas with Front only / Front + Back radio toggle
- [x] T077 [US2] Implement image upload with client-side validation (PNG/JPG, max 10MB)
- [x] T078 [US2] Implement image upload to Convex storage and add to canvas
- [x] T079 [US2] Implement image drag-to-move functionality on canvas
- [x] T080 [US2] Implement image resize via corner handles (maintain aspect ratio by default)
- [x] T081 [US2] Implement image rotation with snap at 0°, 90°, 180°, 270°
- [x] T082 [US2] Create image strip component showing thumbnails with delete (X) buttons
- [x] T083 [US2] Implement 5 image limit with hidden Add More button at limit
- [x] T084 [US2] Implement Cancel button with discard confirmation if changes made
- [x] T085 [US2] Implement Done button to save canvas state and close editor
- [x] T086 [US2] Lazy load customization editor component to reduce initial bundle

**Checkpoint**: Product configuration and customization fully functional

---

## Phase 6: User Story 3 - Shopping Cart & Checkout (Priority: P1) 🎯 MVP

**Goal**: Customers can add items to cart, apply discounts, and complete payment

**Independent Test**: Add items to cart, adjust quantities, apply discount, enter address, complete checkout

### Cart Implementation

- [x] T087 [US3] Create convex/cart.ts with getItems query per convex-api.md
- [x] T088 [P] [US3] Create convex/cart.ts addItem mutation with validation per convex-api.md
- [x] T089 [P] [US3] Create convex/cart.ts updateQuantity mutation per convex-api.md
- [x] T090 [P] [US3] Create convex/cart.ts removeItem mutation per convex-api.md
- [x] T091 [P] [US3] Create convex/cart.ts clear mutation per convex-api.md
- [x] T092 [US3] Create src/hooks/use-cart.ts with real-time cart subscription
- [x] T093 [US3] Create src/components/features/cart-item.tsx with preview, config summary, quantity controls
- [x] T094 [US3] Create src/app/(public)/cart/page.tsx with cart items list and summary
- [x] T095 [US3] Implement quantity adjustment (+/- buttons, validate 1-100)
- [x] T096 [US3] Implement item removal with 5-second undo toast
- [x] T097 [US3] Add "no customization" warning modal on Add to Cart without images
- [x] T098 [US3] Update header cart badge with real-time item count

### Discount Codes

- [x] T099 [US3] Create discount code input UI with Apply button in cart page
- [x] T100 [US3] Implement Stripe coupon validation API call
- [x] T101 [US3] Display applied discount amount and Remove option

### Checkout

- [x] T102 [US3] Create src/app/checkout/page.tsx with address form and order summary
- [x] T103 [US3] Create address form with Full Name, Address Lines, City, State, ZIP, Phone fields
- [x] T104 [US3] Add Zod validation for US address format
- [ ] T105 [US3] Implement address autocomplete using Photon API per research.md
- [x] T106 [US3] Create convex/stripe.ts with createCheckoutSession action per convex-api.md
- [x] T107 [US3] Implement Stripe Checkout Session creation with line items, tax, discount
- [x] T108 [US3] Create redirect to Stripe hosted checkout on Pay button click
- [x] T109 [US3] Create src/app/api/stripe-webhook/route.ts for Stripe webhook handling per webhook-api.md
- [x] T110 [US3] Implement webhook signature verification per webhook-api.md
- [x] T111 [US3] Create convex/orders.ts createFromStripe mutation per convex-api.md
- [x] T112 [US3] Handle checkout.session.completed webhook to create order and clear cart
- [x] T113 [US3] Handle charge.refunded webhook to update order with refund details
- [x] T114 [US3] Create src/app/checkout/success/page.tsx with order confirmation and order number
- [x] T115 [US3] Implement idempotency for webhook processing (store processed event IDs)

**Checkpoint**: Full checkout flow functional with Stripe integration

---

## Phase 7: User Story 4 - User Dashboard & Order Tracking (Priority: P2)

**Goal**: Customers can view order history and track status

**Independent Test**: Sign in, navigate to dashboard, view order list, view order details with timeline

### Implementation for US4

- [ ] T116 [US4] Create src/components/layouts/dashboard-sidebar.tsx with Overview, Orders, Designs links
- [ ] T117 [US4] Create src/app/(dashboard)/dashboard/layout.tsx with sidebar
- [ ] T118 [US4] Create convex/orders.ts getMyOrders query with pagination per convex-api.md
- [ ] T119 [P] [US4] Create convex/orders.ts getById query per convex-api.md
- [ ] T120 [US4] Create src/components/features/order-card.tsx with order number, date, status, total
- [ ] T121 [US4] Create src/app/(dashboard)/dashboard/page.tsx with summary stats and recent orders
- [ ] T122 [US4] Create src/app/(dashboard)/dashboard/orders/page.tsx with paginated order list
- [ ] T123 [US4] Create src/app/(dashboard)/dashboard/orders/[id]/page.tsx with full order details
- [ ] T124 [US4] Implement order timeline component showing status history
- [ ] T125 [US4] Add status color indicators (pending=yellow, accepted=green, sent=blue, delivered=green check, cancelled=red)

**Checkpoint**: User dashboard and order tracking functional

---

## Phase 8: User Story 5 - Saved Designs Management (Priority: P2)

**Goal**: Customers can save, reorder, rename, duplicate, and delete designs

**Independent Test**: Configure product, save design, view in dashboard, reorder, duplicate, delete

### Implementation for US5

- [ ] T126 [US5] Create convex/savedDesigns.ts with list query per convex-api.md
- [ ] T127 [P] [US5] Create convex/savedDesigns.ts create mutation (max 50 limit) per convex-api.md
- [ ] T128 [P] [US5] Create convex/savedDesigns.ts rename mutation per convex-api.md
- [ ] T129 [P] [US5] Create convex/savedDesigns.ts duplicate mutation per convex-api.md
- [ ] T130 [P] [US5] Create convex/savedDesigns.ts delete mutation per convex-api.md
- [ ] T131 [US5] Add Save Design button to product page below Add to Cart
- [ ] T132 [US5] Create save design modal with name input
- [ ] T133 [US5] Create src/components/features/design-card.tsx with preview, name, price, actions
- [ ] T134 [US5] Create src/app/(dashboard)/dashboard/designs/page.tsx with designs grid
- [ ] T135 [US5] Implement Reorder action (add to cart with saved config)
- [ ] T136 [US5] Implement Rename action with inline edit or modal
- [ ] T137 [US5] Implement Duplicate action with "(Copy)" suffix
- [ ] T138 [US5] Implement Delete action with confirmation modal
- [ ] T139 [US5] Show warning badge on designs with inactive products

**Checkpoint**: Saved designs management fully functional

---

## Phase 9: User Story 6 - Admin Product Management (Priority: P2)

**Goal**: Admins can create and manage products with dynamic fields

**Independent Test**: Sign in as admin, create product with images, add dynamic fields, verify on storefront

### Implementation for US6

- [ ] T140 [US6] Create src/components/layouts/admin-sidebar.tsx with Dashboard, Orders, Products, Settings links
- [ ] T141 [US6] Create src/app/(admin)/admin/layout.tsx with admin sidebar
- [ ] T142 [US6] Create convex/admin.ts createProduct mutation per convex-api.md
- [ ] T143 [P] [US6] Create convex/admin.ts updateProduct mutation per convex-api.md
- [ ] T144 [P] [US6] Create convex/admin.ts addProductField mutation per convex-api.md
- [ ] T145 [P] [US6] Create convex/admin.ts updateProductField mutation per convex-api.md
- [ ] T146 [P] [US6] Create convex/admin.ts deleteProductField mutation per convex-api.md
- [ ] T147 [P] [US6] Create convex/admin.ts reorderFields mutation per convex-api.md
- [ ] T148 [US6] Create src/app/(admin)/admin/products/page.tsx with products table
- [ ] T149 [US6] Create src/app/(admin)/admin/products/new/page.tsx with product form
- [ ] T150 [US6] Create src/app/(admin)/admin/products/[id]/page.tsx with product edit form
- [ ] T151 [US6] Implement product image upload with drag-and-drop reordering
- [ ] T152 [US6] Create dynamic field editor modal with field type selection
- [ ] T153 [US6] Implement field options editor for select/button_group/multiselect types
- [ ] T154 [US6] Implement number field settings (min, max, step, price modifier per unit)
- [ ] T155 [US6] Implement field drag-and-drop reordering
- [ ] T156 [US6] Implement product activate/deactivate toggle

**Checkpoint**: Admin product management fully functional

---

## Phase 10: User Story 7 - Admin Order Management (Priority: P2)

**Goal**: Admins can view orders, process through workflow, handle cancellations with refunds

**Independent Test**: View admin dashboard, see pending orders, accept order, send to manufacturer, mark delivered

### Implementation for US7

- [ ] T157 [US7] Create convex/admin.ts getPendingOrders query per convex-api.md
- [ ] T158 [P] [US7] Create convex/admin.ts getAllOrders query with pagination/filter per convex-api.md
- [ ] T159 [US7] Create convex/admin.ts acceptOrder mutation per convex-api.md
- [ ] T160 [P] [US7] Create convex/admin.ts sendToManufacturer mutation per convex-api.md
- [ ] T161 [P] [US7] Create convex/admin.ts markDelivered mutation per convex-api.md
- [ ] T162 [P] [US7] Create convex/admin.ts cancelOrder mutation with Stripe refund per convex-api.md
- [ ] T163 [US7] Create convex/stripe.ts issueRefund action per convex-api.md
- [ ] T164 [US7] Create src/app/(admin)/admin/page.tsx dashboard with pending orders count and list
- [ ] T165 [US7] Create src/app/(admin)/admin/orders/page.tsx with filterable orders table
- [ ] T166 [US7] Create src/app/(admin)/admin/orders/[id]/page.tsx with order details and actions
- [ ] T167 [US7] Implement Accept Order button (status=pending only)
- [ ] T168 [US7] Implement Send to Manufacturer button (status=accepted only)
- [ ] T169 [US7] Implement Mark Delivered button (status=sent_to_manufacturer only)
- [ ] T170 [US7] Implement Cancel & Refund button with reason input modal
- [ ] T171 [US7] Add Download Images button for orders with customization
- [ ] T172 [US7] Implement real-time new order notification with sound
- [ ] T173 [US7] Create src/app/(admin)/admin/settings/page.tsx with manufacturer email setting

**Checkpoint**: Admin order management fully functional

---

## Phase 11: Email Notifications

**Purpose**: All transactional emails per spec FR-050 through FR-052

- [x] T174 Create emails/order-placed.tsx React email template per boxtote-features.md Section 13
- [x] T175 [P] Create emails/order-accepted.tsx React email template
- [x] T176 [P] Create emails/order-sent.tsx React email template (in production)
- [x] T177 [P] Create emails/order-delivered.tsx React email template
- [x] T178 [P] Create emails/order-cancelled.tsx React email template with refund info
- [x] T179 [P] Create emails/manufacturer-order.tsx React email template with download links
- [x] T180 Create convex/emails.ts sendOrderConfirmation action per convex-api.md
- [x] T181 [P] Create convex/emails.ts sendOrderAccepted action per convex-api.md
- [x] T182 [P] Create convex/emails.ts sendOrderCancelled action per convex-api.md
- [x] T183 [P] Create convex/emails.ts sendOrderDelivered action per convex-api.md
- [x] T184 [P] Create convex/emails.ts sendManufacturerNotification action per convex-api.md
- [x] T185 Schedule email sending in order status mutation handlers using ctx.scheduler

**Checkpoint**: All email notifications functional

---

## Phase 12: User Story 9 - Internationalization (Priority: P3)

**Goal**: Users can view site in English or Spanish

**Independent Test**: Change language toggle, verify all UI text switches, verify persistence across sessions

### Implementation for US9

- [x] T186 [US9] Create src/i18n/en.json with all UI strings per constitution i18n section
- [x] T187 [P] [US9] Create src/i18n/es.json with Spanish translations
- [x] T188 [US9] Configure next-intl in src/app/layout.tsx
- [x] T189 [US9] Create language toggle component in header (EN/ES dropdown)
- [x] T190 [US9] Implement language preference persistence in localStorage
- [x] T191 [US9] Update all page components to use useTranslations hook
- [x] T192 [US9] Update product display to use name vs nameEs based on locale
- [x] T193 [US9] Update dynamic field labels to use name vs nameEs based on locale
- [x] T194 [US9] Implement locale-aware date formatting using Intl.DateTimeFormat
- [x] T195 [US9] Implement locale-aware currency formatting using Intl.NumberFormat

**Checkpoint**: Full i18n support for EN/ES

---

## Phase 13: Polish & Cross-Cutting Concerns

**Purpose**: Production readiness, testing, observability per constitution

### Testing

- [x] T196 [P] Create tests/unit/price.test.ts for calculateItemPrice and formatPrice
- [x] T197 [P] Create tests/unit/order-state.test.ts for order state machine transitions
- [x] T198 Create tests/e2e/checkout-flow.spec.ts for complete checkout flow
- [x] T199 [P] Create tests/e2e/admin-orders.spec.ts for admin order management
- [x] T200 [P] Create test factories in tests/fixtures/ for Product, Order, CartItem

### Error Handling

- [x] T201 Create src/app/error.tsx global error boundary with "Try again" button
- [x] T202 [P] Create src/app/not-found.tsx 404 page
- [x] T203 Add error boundaries to each route group: (public)/error.tsx, (dashboard)/error.tsx, (admin)/error.tsx

### Performance

- [x] T204 Verify all images use Next.js Image component
- [x] T205 Add loading.tsx skeleton files for slow-loading routes
- [x] T206 Run bundle analyzer and verify bundle size limits per constitution
- [x] T207 Verify Lighthouse score > 90 for homepage and product pages

### Observability (FR-053 through FR-058)

- [x] T208 Create structured logging helper in src/lib/logger.ts
- [x] T209 Add logging for authentication events (sign-in, sign-out, failed attempts)
- [x] T210 Add logging for order lifecycle events (created, status changes, cancellations)
- [x] T211 Add logging for payment events (checkout initiated, succeeded, failed)
- [x] T212 Create simple metrics dashboard in src/app/(admin)/admin/metrics/page.tsx

### Responsive Design

- [x] T213 Test and fix product grid responsiveness (3 cols → 2 cols → 1 col)
- [x] T214 Test and fix customization editor mobile fullscreen behavior
- [x] T215 Test and fix admin tables mobile card layout
- [x] T216 Test and fix navigation mobile hamburger menu

### Final Validation

- [x] T217 Run quickstart.md validation from fresh clone
- [x] T218 Verify all acceptance criteria from spec.md user stories
- [x] T219 Run constitution compliance checklist

**Checkpoint**: Production-ready application

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 - BLOCKS all user stories
- **US8 Auth (Phase 3)**: Depends on Phase 2 - Required for protected routes
- **US1 Browsing (Phase 4)**: Depends on Phases 2, 3
- **US2 Configuration (Phase 5)**: Depends on Phase 4
- **US3 Checkout (Phase 6)**: Depends on Phases 4, 5
- **US4 Dashboard (Phase 7)**: Depends on Phase 6
- **US5 Designs (Phase 8)**: Depends on Phases 5, 7
- **US6 Admin Products (Phase 9)**: Depends on Phase 3 (admin auth)
- **US7 Admin Orders (Phase 10)**: Depends on Phases 6, 9
- **Emails (Phase 11)**: Depends on Phases 6, 10
- **i18n (Phase 12)**: Can start after Phase 4
- **Polish (Phase 13)**: Depends on all previous phases

### Parallel Opportunities

**After Phase 2 Foundation**:
- US1 Browsing + US6 Admin Products can run in parallel (separate concerns)

**After Phase 6 Checkout**:
- US4 Dashboard + US7 Admin Orders can run in parallel

**Within Each Phase**:
- Tasks marked [P] can run in parallel

### User Story Priority Order

1. **P1 (MVP Critical)**: US8 → US1 → US2 → US3
2. **P2 (Core Features)**: US4, US5, US6, US7 (can parallelize)
3. **P3 (Enhancement)**: US9

---

## Task Counts by Phase

| Phase | Description | Task Count |
|-------|-------------|------------|
| 1 | Setup | 14 |
| 2 | Foundational | 28 |
| 3 | US8 Authentication | 5 |
| 4 | US1 Product Browsing | 11 |
| 5 | US2 Configuration & Customization | 27 |
| 6 | US3 Cart & Checkout | 29 |
| 7 | US4 Dashboard | 10 |
| 8 | US5 Saved Designs | 14 |
| 9 | US6 Admin Products | 17 |
| 10 | US7 Admin Orders | 17 |
| 11 | Emails | 12 |
| 12 | US9 i18n | 10 |
| 13 | Polish | 24 |
| **Total** | | **218** |

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- All monetary calculations in cents (integers) per constitution
- Verify auth in all Convex mutations per security principles
- All prices calculated server-side, never trust client
- Order state machine must be strictly enforced
- Commit after each task or logical group
