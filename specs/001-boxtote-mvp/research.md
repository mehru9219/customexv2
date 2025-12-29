# Phase 0: Research & Technical Decisions

**Feature**: BoxTote E-Commerce Platform MVP
**Date**: 2025-12-21

## Technology Decisions

### 1. Canvas Library for Customization Editor

**Decision**: Fabric.js

**Rationale**:
- Built-in object model with selection and transformation handles
- Serialization/deserialization for saving canvas state
- Well-documented API for common use cases
- Active maintenance and community support
- Handles touch events for mobile

**Alternatives Considered**:
| Library | Pros | Cons | Why Rejected |
|---------|------|------|--------------|
| Konva | React-friendly, lighter bundle | Fewer features than Fabric | Missing object serialization |
| Raw Canvas API | Smallest bundle, full control | Lots of boilerplate code | Too much custom work for MVP |

**Implementation Notes**:
- Lazy load the editor component to reduce initial bundle
- Use `fabric.Image.fromURL()` for loading uploaded images
- Store positions as percentages (0-100) for responsive scaling

---

### 2. i18n Library

**Decision**: next-intl

**Rationale**:
- Built specifically for Next.js App Router
- Server component support
- Simple JSON-based translations
- Type-safe message keys
- Locale detection and persistence

**Alternatives Considered**:
| Library | Pros | Cons | Why Rejected |
|---------|------|------|--------------|
| react-i18next | Popular, feature-rich | Complex setup for App Router | Overkill for EN/ES only |
| next-translate | Simple | Less active maintenance | next-intl has better App Router support |

**Implementation Notes**:
- Store language preference in cookie (persists across sessions)
- Product translations via `name` + `nameEs` fields in database
- UI strings in `/src/i18n/en.json` and `/src/i18n/es.json`

---

### 3. Address Autocomplete

**Decision**: Photon API (Komoot)

**Rationale**:
- Free, no API key required
- Good US address coverage
- Simple REST API
- No usage limits for reasonable traffic

**Alternatives Considered**:
| Service | Pros | Cons | Why Rejected |
|---------|------|------|--------------|
| Google Places | Best accuracy | Expensive, requires API key | Cost for MVP |
| Mapbox | Good accuracy | Requires API key, complex | Complexity for MVP |
| Manual entry only | Simplest | Poor UX | User experience concern |

**Implementation Notes**:
- Filter results to US only: `f.properties.country === 'United States'`
- Optional: add Leaflet map preview for visual confirmation
- Fallback to manual entry if API unavailable

---

### 4. Email Templates

**Decision**: React Email + Resend

**Rationale**:
- React components for email templates (familiar syntax)
- Type-safe props
- Good rendering across email clients
- Resend has simple API and good deliverability

**Alternatives Considered**:
| Approach | Pros | Cons | Why Rejected |
|----------|------|------|--------------|
| MJML | Good email rendering | Learning new syntax | React Email more familiar |
| Plain HTML | Simple | Hard to maintain | Styling complexity |
| SendGrid | Feature-rich | More complex setup | Resend simpler for MVP |

**Implementation Notes**:
- Templates in `/emails/` directory
- Call from Convex actions using Resend SDK
- Separate templates per language (or inline conditionals)

---

### 5. Form Validation

**Decision**: Zod + react-hook-form

**Rationale**:
- Zod provides type-safe validation schemas
- Reusable between client and server (Convex validators derived from Zod)
- react-hook-form is performant and well-integrated with Zod

**Implementation Notes**:
- Define schemas in `/src/lib/validations.ts`
- Use `@hookform/resolvers/zod` for form integration
- Share validation logic between client forms and Convex functions

---

### 6. Admin Role Detection

**Decision**: Convex `admins` table (Option B)

**Rationale**:
- More flexible than Clerk metadata
- Can manage admins without Clerk dashboard access
- Query in Convex functions alongside other data

**Alternatives Considered**:
| Approach | Pros | Cons | Why Rejected |
|----------|------|------|--------------|
| Clerk publicMetadata | Simple | Requires Clerk dashboard access | Less flexible |

**Implementation Notes**:
- Create `admins` table with `userId` and `email`
- Helper function `assertAdmin(ctx)` for Convex mutations
- Middleware checks via API call to Convex (or cached in session)

---

### 7. State Management

**Decision**: React hooks + Convex real-time queries

**Rationale**:
- Convex provides real-time data synchronization
- No need for additional state management library
- Local state with `useState`/`useReducer` for UI state
- Custom hooks encapsulate business logic

**Implementation Notes**:
- `useCart()` hook wraps Convex queries/mutations
- `useCustomization()` hook manages editor state
- No Redux/Zustand needed—Convex handles server state

---

### 8. Testing Strategy

**Decision**: Vitest (unit) + Playwright (E2E)

**Rationale**:
- Vitest is fast, compatible with Jest API
- Playwright handles modern browsers, good for Next.js
- Match testing pyramid: more unit tests, fewer E2E

**Implementation Notes**:
- Unit tests for price calculations, order state machine
- Integration tests for Convex functions (using test client)
- E2E tests for critical paths (checkout, admin orders)

---

### 9. Observability

**Decision**: Convex built-in logs + external dashboard

**Rationale**:
- Convex provides function logs and errors in dashboard
- For metrics dashboard (FR-057), use simple approach:
  - Log events to Convex table
  - Query and aggregate in admin dashboard
  - Future: integrate with external service (PostHog, etc.)

**Implementation Notes**:
- Structured logging via custom helper
- `events` table for analytics (order counts, errors)
- Admin `/admin/metrics` page for dashboard
- Consider PostHog for more advanced analytics post-MVP

---

## Architecture Decisions

### Data Flow

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Next.js App   │────▶│     Convex      │────▶│  External APIs  │
│   (Frontend)    │◀────│   (Backend)     │◀────│ Stripe, Resend  │
└─────────────────┘     └─────────────────┘     └─────────────────┘
         │                      │
         │   Real-time          │   File Storage
         │   Subscriptions      │   (images)
         ▼                      ▼
┌─────────────────┐     ┌─────────────────┐
│    Browser      │     │  Convex Cloud   │
│   (React UI)    │     │   (Database)    │
└─────────────────┘     └─────────────────┘
```

### File Storage Strategy

- All uploads go to Convex storage
- Storage IDs stored in database (not URLs)
- Generate temporary URLs when needed
- Retention: order exists + 90 days after delivery

### Payment Flow

1. Client calls `createCheckoutSession` action
2. Convex creates Stripe Checkout Session with line items
3. Client redirects to Stripe hosted checkout
4. User completes payment on Stripe
5. Stripe sends webhook to `/api/stripe-webhook`
6. Next.js API route verifies signature, calls Convex mutation
7. Order created, cart cleared, email sent

---

## Resolved Unknowns

| Unknown | Resolution |
|---------|------------|
| Canvas library | Fabric.js (object model, serialization) |
| i18n approach | next-intl (App Router native) |
| Address autocomplete | Photon API (free, no key) |
| Email service | Resend + React Email |
| Admin detection | Convex admins table |
| Testing framework | Vitest + Playwright |

---

## Next Steps

With research complete, proceed to Phase 1:
1. Generate `data-model.md` with Convex schema
2. Generate API contracts in `contracts/`
3. Generate `quickstart.md` with setup instructions
