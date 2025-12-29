<!--
  SYNC IMPACT REPORT
  ==================
  Version Change: 0.0.0 → 1.0.0 (MAJOR: Initial constitution adoption)

  Added Principles:
  - I. Simplicity
  - II. Clarity
  - III. Reliability
  - IV. Maintainability

  Added Sections:
  - Code Quality Standards (TypeScript, file structure, naming, components, Convex)
  - Testing Standards (pyramid, coverage requirements, E2E critical paths)
  - User Experience Principles (loading states, error states, confirmations, forms)
  - Performance Requirements (Core Web Vitals, images, bundles, queries, caching)
  - Security Principles (authentication, validation, file uploads, Stripe)
  - Data Integrity Rules (prices, snapshots, state machine, limits)
  - Business Logic Constraints (products, fields, cart, checkout, designs, admin)
  - Internationalization Standards (EN/ES, translations, formatting)
  - Error Handling Philosophy (categories, responses, boundaries, logging)
  - Governance

  Templates Requiring Updates:
  - .specify/templates/plan-template.md: ✅ Constitution Check section aligned
  - .specify/templates/spec-template.md: ✅ No changes needed (generic template)
  - .specify/templates/tasks-template.md: ✅ No changes needed (generic template)
  - .specify/templates/checklist-template.md: ✅ No changes needed (generic template)

  Deferred Items: None
-->

# BoxTote E-Commerce Platform Constitution

> This document defines the non-negotiable principles, standards, and guidelines for
> building and maintaining the BoxTote e-commerce platform. Every decision—code, design,
> or architecture—must align with these principles.

## Core Principles

### I. Simplicity

The simplest solution that works is the best solution.

- MUST avoid over-engineering; only implement what is explicitly required
- MUST NOT build features outside defined scope (no mobile-first, no real-time
  collaboration, no complex image editing, no inventory management, no multi-vendor)
- MUST justify any added complexity with documented rationale

### II. Clarity

Code should read like documentation.

- MUST use explicit TypeScript types for all function parameters and returns
- MUST follow naming conventions consistently (PascalCase components, camelCase hooks,
  SCREAMING_SNAKE_CASE constants)
- MUST keep components under 150 lines; split if larger
- MUST use named exports only (no default exports for components)

### III. Reliability

Users trust us with their money and designs.

- MUST handle all money calculations in cents (integers) on the server
- MUST snapshot all order data at purchase time (no references to mutable product data)
- MUST enforce order state machine transitions strictly
- MUST validate all inputs on both client and server
- MUST verify Stripe webhook signatures

### IV. Maintainability

Future developers should thank us, not curse us.

- MUST follow the defined file/folder structure
- MUST keep business logic in hooks or server functions, not components
- MUST use Tailwind CSS only (no custom CSS files, no inline styles)
- MUST write tests for money calculations, state transitions, auth guards, and webhooks

## Code Quality Standards

### Tech Stack (Non-Negotiable)

| Technology | Purpose |
|------------|---------|
| Next.js 14+ (App Router) | Framework |
| React 18+ with TypeScript (strict mode) | UI |
| Convex | Database + file storage |
| Clerk | Authentication |
| Stripe | Payments |
| Tailwind CSS | Styling |
| Resend | Emails |

### TypeScript Rules

| Rule | Requirement |
|------|-------------|
| Strict mode | `"strict": true` in tsconfig |
| No `any` | Use `unknown` and narrow types |
| No `!` assertions | Handle null/undefined explicitly |
| Enums | Use `as const` objects instead |
| Return types | Explicit on all exported functions |

### File Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (public)/           # Public routes (products, cart)
│   ├── (auth)/             # Auth routes (sign-in, sign-up)
│   ├── (dashboard)/        # Customer dashboard
│   └── (admin)/            # Admin panel
├── components/
│   ├── ui/                 # Reusable UI primitives
│   ├── features/           # Feature-specific components
│   └── layouts/            # Layout components
├── convex/
│   ├── schema.ts           # Database schema (single source of truth)
│   ├── functions/          # Queries and mutations by domain
│   └── _generated/         # Auto-generated types
├── lib/                    # Utilities, constants, validations
├── hooks/                  # Custom React hooks
├── types/                  # Shared TypeScript types
└── i18n/                   # Translations (en.json, es.json)
```

### Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Components | PascalCase | `ProductCard.tsx` |
| Hooks | camelCase with "use" prefix | `useCart.ts` |
| Utilities | camelCase | `formatPrice.ts` |
| Constants | SCREAMING_SNAKE_CASE | `MAX_IMAGES = 5` |
| Types/Interfaces | PascalCase | `type CartItem = {...}` |
| Database tables | camelCase plural | `products`, `cartItems` |
| API routes | kebab-case | `/api/stripe-webhook` |

### Convex Function Rules

- MUST always validate args using Convex validators
- MUST always check auth as first line in protected mutations
- MUST return only what the client needs
- MUST use transactions for multi-table updates

## Testing Standards

### Testing Pyramid

```
        ┌───────────┐
        │   E2E     │  ← Critical user flows only (5-10 tests)
        ├───────────┤
        │Integration│  ← API + database interactions (20-30 tests)
        ├───────────┤
        │   Unit    │  ← Business logic, utilities (50+ tests)
        └───────────┘
```

### Mandatory Test Coverage

| Category | Requirement |
|----------|-------------|
| Money calculations | 100% coverage |
| Order state machine | All transitions |
| Customization logic | Core flows |
| Auth guards | All protected routes |
| Stripe webhooks | All event types |
| Form validations | All user inputs |

### E2E Critical Paths (Must Have)

1. Guest → Browse → View Product → (blocked at checkout)
2. User → Configure Product → Add Images → Add to Cart → Checkout → Success
3. User → Skip Customization (warning) → Checkout → Success
4. User → Save Design → Dashboard → Reorder → Checkout
5. Admin → View Order → Accept → Send to Manufacturer → Mark Delivered
6. Admin → View Order → Cancel → Verify Refund Issued
7. Admin → Create Product → Add Dynamic Fields → Verify on Frontend

## User Experience Principles

### Loading States (Mandatory)

Every async action MUST show a loading state:
- Page load: Skeleton or spinner
- Form submit: Button disabled + loading text
- Image upload: Progress indicator
- Checkout: Full-page loading with message
- Delete action: Confirm dialog with loading

### Error States (Mandatory)

Every error MUST be:
1. Human-readable (not technical)
2. Actionable (what can user do?)
3. Recoverable (retry option or alternative)

### Confirmation Dialogs Required For

- Delete saved design
- Cancel order (admin) with reason input
- Clear customization
- Leave page with unsaved work (browser prompt)

### Form UX Standards

| Rule | Implementation |
|------|----------------|
| Label every input | Above input, always visible |
| Show required fields | Asterisk or "(required)" |
| Validate on blur | Not on every keystroke |
| Show errors inline | Below the input, red text |
| Preserve input on error | Never clear form on failure |

## Performance Requirements

### Core Web Vitals Targets

| Metric | Target | Maximum |
|--------|--------|---------|
| LCP | < 2.0s | < 2.5s |
| FID | < 50ms | < 100ms |
| CLS | < 0.05 | < 0.1 |
| TTFB | < 200ms | < 400ms |

### Image Optimization

- MUST use Next.js Image component (never raw img tags)
- Product images: Max 800x800px, < 200KB
- Customization uploads: Max 10MB (validated)
- MUST lazy load all below-fold images

### Bundle Size Limits

| Bundle | Maximum Size (gzipped) |
|--------|------------------------|
| Initial JS | < 150KB |
| Per-route JS | < 50KB |
| Total CSS | < 50KB |

### Database Query Rules

- MUST paginate list queries (max 20 items per request)
- MUST index all filtered/sorted fields
- MUST NOT have N+1 queries

## Security Principles

### Authentication Rules

- MUST verify auth in every Convex function accessing user data
- MUST check admin role for all admin functions
- Admin detection via Clerk metadata or Convex role table

### Input Validation

| Input | Validation |
|-------|------------|
| Prices | Positive integers (cents) |
| Quantities | Positive integers, max 100 |
| Image files | PNG/JPG only, max 10MB |
| Text fields | Max length, sanitize HTML |
| IDs | Valid Convex ID format |
| Addresses | US only, validated format |

### File Upload Security

- MUST validate file type on client AND server
- MUST validate file size on client AND server
- MUST delete invalid files from storage immediately

### Stripe Security

- MUST always verify Stripe webhook signatures
- MUST calculate totals on server (never trust client prices)
- MUST use idempotency keys for all Stripe API calls
- MUST handle all webhook events (especially failed payments)

## Data Integrity Rules

### Price Calculations

- ALL prices MUST be in cents (integers)
- ALL calculations MUST happen on server
- MUST NOT use floating point math for money

### Order Data Snapshots

When an order is placed, MUST snapshot:
- Product name and type
- Unit price at time of order
- All selected fields with price modifiers
- Full customization data
- Calculated total

### Order State Machine

Valid transitions ONLY:
- pending → accepted, cancelled
- accepted → sent_to_manufacturer, cancelled
- sent_to_manufacturer → delivered, cancelled
- delivered → (terminal)
- cancelled → (terminal)

Invalid transitions MUST throw an error.

### Customization Limits

| Constraint | Value | Enforcement |
|------------|-------|-------------|
| Max images per product | 5 | Client + Server |
| Max image size | 10MB | Client + Server |
| Allowed formats | PNG, JPG | Client + Server |
| Image position X/Y | 0% - 100% | Server |
| Image scale | 10% - 200% | Server |
| Image rotation | 0 - 359 degrees | Server |

## Business Logic Constraints

### Product Rules

- Product types: Only "box" or "tote_bag"
- Base price MUST be > 0
- Only active products shown to customers
- Products with orders: soft delete only (mark inactive)

### Dynamic Fields

- Field types: select, multiselect, collapsible, checkbox, number
- Required fields MUST have value before checkout
- Price modifiers: positive, negative, or zero
- Delete field: soft delete (orders preserve snapshot)

### Cart Rules

- Quantity: 1-100 per item
- Guest cart NOT allowed (must sign in)
- Inactive product: remove from cart, notify user
- Price changes: recalculate on checkout

### Checkout Rules

- Shipping: US addresses only
- Payment: Stripe only
- Tax: Stripe Tax (automatic)
- Discounts: Stripe Coupons

### Saved Designs

- Max 50 per user
- Inactive product: show warning, block reorder

### Admin Rules

- Order accept: triggers customer email
- Order cancel: triggers Stripe refund + customer email
- Send to manufacturer: triggers manufacturer email + customer email
- Mark delivered: triggers customer email
- Edit order: NOT allowed (cancel and reorder)

## Internationalization Standards

### Supported Languages

- English (en) - Default
- Spanish (es)

### Translatable Content

- UI strings (buttons, labels, messages)
- Product names and descriptions (via `name` + `nameEs` fields)
- Dynamic field labels and options
- Email templates (separate per language)
- Error messages

### Non-Translatable

- Order numbers, prices (format locale-aware)
- Admin panel (English only)
- Logs (English only)

### Formatting

- MUST use Intl for locale-aware number/currency formatting
- Currency: USD only

## Error Handling Philosophy

### Error Categories

| Type | User Message | Retryable |
|------|--------------|-----------|
| VALIDATION | Specific field error | No |
| AUTH | "Please sign in" / "Access denied" | No |
| NOT_FOUND | "Item not found" | No |
| CONFLICT | Specific business rule | No |
| EXTERNAL | "Service temporarily unavailable. Please try again." | Yes |
| INTERNAL | "Something went wrong. Please try again." | Yes |

### Error Boundaries

- MUST wrap route segments in error boundaries
- MUST provide "Try again" option for retryable errors

### Logging

- MUST use structured logging
- MUST include relevant context (userId, orderId, error details)

## Governance

### Constitution Authority

This Constitution supersedes all other practices. All PRs and reviews MUST verify
compliance with these principles and standards.

### Amendment Process

1. Propose amendment via PR with clear rationale
2. Document impact on existing code
3. Provide migration plan if breaking change
4. Update version according to semantic versioning:
   - MAJOR: Backward incompatible changes (principle removals/redefinitions)
   - MINOR: New sections or materially expanded guidance
   - PATCH: Clarifications, wording, typo fixes

### Compliance Review

- All PRs MUST pass Constitution Check before merge
- Complexity violations MUST be documented and justified
- Security violations are blocking (no exceptions)

**Version**: 1.0.0 | **Ratified**: 2025-12-21 | **Last Amended**: 2025-12-21
