# Implementation Plan: BoxTote E-Commerce Platform MVP

**Branch**: `001-boxtote-mvp` | **Date**: 2025-12-21 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-boxtote-mvp/spec.md`

## Summary

Full-stack e-commerce platform for selling customizable boxes and tote bags. Customers can configure products with admin-defined options, upload and position images on 2D canvases, and checkout via Stripe. Built with Next.js 14 (App Router), Convex for real-time database and file storage, Clerk for authentication, and Stripe for payments.

## Technical Context

**Language/Version**: TypeScript 5.x (strict mode), Node.js 18+
**Primary Dependencies**: Next.js 14+, React 18+, Convex, Clerk, Stripe, Tailwind CSS, Fabric.js, Resend, next-intl, Zod
**Storage**: Convex (database + file storage)
**Testing**: Vitest (unit), Playwright (E2E)
**Target Platform**: Web (desktop-first, mobile-functional)
**Project Type**: Web application (single monorepo)
**Performance Goals**: LCP < 2s, FID < 50ms, CLS < 0.05, 100 concurrent users
**Constraints**: US shipping only, USD currency, 99.5% uptime target
**Scale/Scope**: ~15 pages, 6 entities, 58 functional requirements

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Status |
|-----------|------|--------|
| Simplicity | Feature is within defined scope (no mobile-first, real-time collab, complex image editing, inventory, multi-vendor) | ✅ |
| Simplicity | No unnecessary complexity; justification documented if exceeding baseline | ✅ |
| Clarity | TypeScript strict mode; no `any` types; explicit return types | ✅ |
| Clarity | Follows file structure and naming conventions | ✅ |
| Reliability | Money in cents; server-side calculations; order snapshots | ✅ |
| Reliability | Order state machine transitions enforced | ✅ |
| Maintainability | Business logic in hooks/server functions, not components | ✅ |
| Maintainability | Tests planned for money, state machine, auth guards, webhooks | ✅ |
| Security | Auth verified in all Convex functions; admin role checked | ✅ |
| Security | Input validation on client AND server | ✅ |
| Performance | Next.js Image component; lazy loading; pagination | ✅ |
| UX | Loading states for all async actions | ✅ |
| UX | Human-readable, actionable error messages | ✅ |
| i18n | EN/ES translations for user-facing content | ✅ |

## Project Structure

### Documentation (this feature)

```text
specs/001-boxtote-mvp/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── (public)/                    # Public routes
│   │   ├── page.tsx                 # Homepage
│   │   ├── products/
│   │   │   ├── page.tsx             # Products listing
│   │   │   └── [id]/page.tsx        # Product detail
│   │   └── cart/page.tsx            # Cart
│   ├── (auth)/
│   │   ├── sign-in/[[...sign-in]]/page.tsx
│   │   └── sign-up/[[...sign-up]]/page.tsx
│   ├── (dashboard)/
│   │   └── dashboard/
│   │       ├── page.tsx             # Overview
│   │       ├── orders/
│   │       │   ├── page.tsx         # Orders list
│   │       │   └── [id]/page.tsx    # Order detail
│   │       └── designs/page.tsx     # Saved designs
│   ├── (admin)/
│   │   └── admin/
│   │       ├── page.tsx             # Admin dashboard
│   │       ├── orders/
│   │       │   ├── page.tsx
│   │       │   └── [id]/page.tsx
│   │       ├── products/
│   │       │   ├── page.tsx
│   │       │   ├── new/page.tsx
│   │       │   └── [id]/page.tsx
│   │       └── settings/page.tsx
│   ├── checkout/
│   │   ├── page.tsx                 # Checkout form
│   │   └── success/page.tsx         # Success page
│   ├── api/
│   │   └── stripe-webhook/route.ts  # Stripe webhook handler
│   ├── layout.tsx                   # Root layout
│   └── globals.css
├── components/
│   ├── ui/                          # Reusable primitives
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── select.tsx
│   │   ├── modal.tsx
│   │   ├── toast.tsx
│   │   └── skeleton.tsx
│   ├── features/                    # Feature components
│   │   ├── product-card.tsx
│   │   ├── product-configurator.tsx
│   │   ├── customization-editor.tsx
│   │   ├── cart-item.tsx
│   │   ├── order-card.tsx
│   │   └── design-card.tsx
│   └── layouts/                     # Layout components
│       ├── header.tsx
│       ├── footer.tsx
│       ├── dashboard-sidebar.tsx
│       └── admin-sidebar.tsx
├── lib/
│   ├── utils.ts                     # Utility functions
│   ├── constants.ts                 # App constants
│   ├── validations.ts               # Zod schemas
│   └── price.ts                     # Price calculation utilities
├── hooks/
│   ├── use-cart.ts
│   ├── use-toast.ts
│   └── use-customization.ts
├── types/
│   └── index.ts                     # Shared types
└── i18n/
    ├── en.json
    └── es.json

convex/
├── schema.ts                        # Database schema
├── products.ts                      # Product queries/mutations
├── productFields.ts                 # Dynamic fields
├── cart.ts                          # Cart operations
├── orders.ts                        # Order operations
├── savedDesigns.ts                  # Saved designs
├── admin.ts                         # Admin operations
├── stripe.ts                        # Stripe actions
├── emails.ts                        # Email actions
├── files.ts                         # File upload utilities
└── _generated/                      # Auto-generated

emails/                              # React email templates
├── order-placed.tsx
├── order-accepted.tsx
├── order-cancelled.tsx
├── order-delivered.tsx
└── manufacturer-order.tsx

tests/
├── unit/
│   ├── price.test.ts
│   └── order-state.test.ts
├── integration/
│   ├── cart.test.ts
│   └── checkout.test.ts
└── e2e/
    ├── checkout-flow.spec.ts
    └── admin-orders.spec.ts
```

**Structure Decision**: Single monorepo with Next.js App Router. Frontend and backend (Convex functions) colocated. Follows constitution file structure.

## Complexity Tracking

No constitution violations requiring justification. The architecture follows the simplest approach that satisfies requirements:
- Single database (Convex) instead of separate services
- Convex file storage instead of separate S3/CDN
- Stripe hosted checkout instead of custom payment form
- Fabric.js for canvas (justified: provides object model, transformation handles, serialization)

## Implementation Phases

### Phase 1: Foundation (~3-4 days)
- Project initialization (Next.js, Convex, Clerk)
- Database schema definition
- Authentication setup (Clerk + Convex integration)
- Base UI components (Button, Input, Modal, Toast)
- Layout components (Header, Footer)
- i18n setup (next-intl)

### Phase 2: Product Experience (~4-5 days)
- Products listing page
- Product detail page
- Dynamic fields rendering
- Price calculation
- Add to cart (without customization)

### Phase 3: Customization Editor (~5-7 days)
- Fabric.js canvas setup
- Box net canvas with face labels
- Tote bag canvas (front/front+back)
- Image upload to Convex storage
- Drag, resize, rotate interactions
- Save customization state

### Phase 4: Cart & Checkout (~4-5 days)
- Cart page with real-time sync
- Quantity adjustment and item removal
- Discount code validation
- Address form with autocomplete
- Stripe checkout session creation
- Webhook handler for order creation

### Phase 5: User Dashboard (~3-4 days)
- Dashboard overview
- Order history with pagination
- Order detail with timeline
- Saved designs list
- Reorder, duplicate, delete actions

### Phase 6: Admin Panel (~5-6 days)
- Admin authentication middleware
- Admin dashboard with pending orders count
- Order management (accept, send to manufacturer, deliver, cancel)
- Product CRUD with dynamic fields editor
- Real-time new order notifications

### Phase 7: Emails & Notifications (~2-3 days)
- React email templates
- Order confirmation email
- Status update emails
- Manufacturer notification with download links

### Phase 8: Polish & Launch (~3-4 days)
- i18n completion
- Responsive design pass
- Performance optimization
- Error boundaries
- Testing (unit, integration, E2E)
- Observability setup (logging, metrics dashboard)

## External Dependencies

| Service | Purpose | Integration Complexity |
|---------|---------|----------------------|
| Convex | Database + file storage + real-time | Low-Medium |
| Clerk | Authentication | Low |
| Stripe | Payments, tax, discounts, refunds | Medium |
| Resend | Email delivery | Low |
| Photon | Address autocomplete (optional) | Low |

## Risk Assessment

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| Fabric.js bundle size | Performance | Medium | Lazy load editor component |
| Canvas mobile touch | UX | Medium | Test early, add fallback controls |
| Stripe webhook failures | Lost orders | Low | Retry logic, logging, idempotency |
| File upload abuse | Cost | Low | Rate limiting (20/hr), size limits |
