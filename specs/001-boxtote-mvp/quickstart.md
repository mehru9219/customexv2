# Quickstart Guide: BoxTote E-Commerce Platform

**Feature**: 001-boxtote-mvp
**Date**: 2025-12-21

## Prerequisites

- Node.js 18.17 or later
- npm 9+ (or pnpm/yarn)
- Git
- A Clerk account (free tier available)
- A Stripe account (test mode)
- A Resend account (free tier available)
- A Convex account (free tier available)

---

## Step 1: Create Next.js Project

```bash
npx create-next-app@latest boxtote --typescript --tailwind --eslint --app --src-dir
cd boxtote
```

---

## Step 2: Install Dependencies

```bash
# Convex (database + file storage + real-time)
npm install convex

# Clerk (authentication)
npm install @clerk/nextjs

# Stripe (payments)
npm install stripe @stripe/stripe-js

# UI Utilities
npm install clsx tailwind-merge lucide-react

# Form handling
npm install zod react-hook-form @hookform/resolvers

# Email
npm install resend @react-email/components

# Canvas (customization editor)
npm install fabric
npm install -D @types/fabric

# i18n
npm install next-intl

# Toast notifications
npm install sonner

# Dev dependencies
npm install -D prettier prettier-plugin-tailwindcss vitest @testing-library/react playwright
```

---

## Step 3: Initialize Convex

```bash
npx convex dev
```

This will:
1. Prompt you to log in to Convex
2. Create a new project (or select existing)
3. Generate the `convex/` directory
4. Start the Convex dev server

Keep this terminal running during development.

---

## Step 4: Create Environment Variables

Create `.env.local` in the project root:

```env
# Convex (auto-populated by `npx convex dev`)
CONVEX_DEPLOYMENT=dev:your-deployment-name
NEXT_PUBLIC_CONVEX_URL=https://your-project.convex.cloud

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
CLERK_SECRET_KEY=sk_test_xxxxx
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Stripe
STRIPE_SECRET_KEY=sk_test_xxxxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx

# Resend
RESEND_API_KEY=re_xxxxx

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Step 5: Configure Clerk

1. Go to [clerk.com](https://clerk.com) and create a new application
2. Copy your API keys to `.env.local`
3. In Clerk Dashboard, go to JWT Templates
4. Create a new template named "convex" with this config:
   ```json
   {
     "aud": "convex"
   }
   ```

---

## Step 6: Configure Convex Auth

Create `convex/auth.config.ts`:

```typescript
export default {
  providers: [
    {
      domain: process.env.CLERK_JWT_ISSUER_DOMAIN,
      applicationID: "convex",
    },
  ],
};
```

Add to Convex environment variables (via dashboard or CLI):
```bash
npx convex env set CLERK_JWT_ISSUER_DOMAIN "https://your-clerk-domain.clerk.accounts.dev"
```

---

## Step 7: Configure Stripe

1. Go to [stripe.com/test](https://stripe.com/test) and copy test API keys
2. Enable Stripe Tax in Dashboard > Settings > Tax
3. Create test coupons in Dashboard > Products > Coupons
4. For local webhook testing:
   ```bash
   # Install Stripe CLI
   brew install stripe/stripe-cli/stripe

   # Login
   stripe login

   # Forward webhooks (run in separate terminal)
   stripe listen --forward-to localhost:3000/api/stripe-webhook
   ```
5. Copy the webhook signing secret to `STRIPE_WEBHOOK_SECRET`

---

## Step 8: Configure Resend

1. Go to [resend.com](https://resend.com) and create an account
2. Get your API key from Dashboard > API Keys
3. (Production) Verify your domain in Dashboard > Domains

---

## Step 9: Set Up Project Structure

Create the following directories:

```bash
mkdir -p src/app/\(public\)
mkdir -p src/app/\(auth\)/sign-in/\[\[...sign-in\]\]
mkdir -p src/app/\(auth\)/sign-up/\[\[...sign-up\]\]
mkdir -p src/app/\(dashboard\)/dashboard/orders/\[id\]
mkdir -p src/app/\(dashboard\)/dashboard/designs
mkdir -p src/app/\(admin\)/admin/orders/\[id\]
mkdir -p src/app/\(admin\)/admin/products/new
mkdir -p src/app/\(admin\)/admin/products/\[id\]
mkdir -p src/app/\(admin\)/admin/settings
mkdir -p src/app/checkout/success
mkdir -p src/app/api/stripe-webhook
mkdir -p src/components/ui
mkdir -p src/components/features
mkdir -p src/components/layouts
mkdir -p src/lib
mkdir -p src/hooks
mkdir -p src/types
mkdir -p src/i18n
mkdir -p emails
mkdir -p tests/unit
mkdir -p tests/integration
mkdir -p tests/e2e
```

---

## Step 10: Set Up Root Layout

Update `src/app/layout.tsx`:

```typescript
import { ClerkProvider } from "@clerk/nextjs";
import { ConvexClientProvider } from "@/components/providers/convex-provider";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata = {
  title: "BoxTote - Custom Boxes & Tote Bags",
  description: "Design and order custom boxes and tote bags",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body>
          <ConvexClientProvider>
            {children}
            <Toaster position="top-right" />
          </ConvexClientProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
```

Create `src/components/providers/convex-provider.tsx`:

```typescript
"use client";

import { ConvexProvider, ConvexReactClient } from "convex/react";
import { ReactNode } from "react";

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  return <ConvexProvider client={convex}>{children}</ConvexProvider>;
}
```

---

## Step 11: Create Database Schema

Create `convex/schema.ts` with the schema from `data-model.md`.

Run `npx convex dev` to push the schema (should be running already).

---

## Step 12: Add First Admin

After signing up, add yourself as admin:

```typescript
// Run in Convex dashboard or create a seed script
await ctx.db.insert("admins", {
  userId: "user_xxxxx",  // Your Clerk user ID
  email: "you@example.com",
  createdAt: Date.now(),
});
```

---

## Development Workflow

### Terminal 1: Next.js
```bash
npm run dev
```

### Terminal 2: Convex
```bash
npx convex dev
```

### Terminal 3: Stripe Webhooks (optional)
```bash
stripe listen --forward-to localhost:3000/api/stripe-webhook
```

### Access Points
- Frontend: http://localhost:3000
- Convex Dashboard: https://dashboard.convex.dev
- Clerk Dashboard: https://dashboard.clerk.com
- Stripe Dashboard: https://dashboard.stripe.com/test

---

## Testing

### Run Unit Tests
```bash
npm run test
```

### Run E2E Tests
```bash
npm run test:e2e
```

### Test Stripe Webhooks
```bash
# Trigger test events
stripe trigger checkout.session.completed
stripe trigger charge.refunded
```

---

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Convex Production

```bash
npx convex deploy
```

### Stripe Production

1. Switch to live mode in Stripe Dashboard
2. Update API keys in production environment
3. Configure production webhook endpoint
4. Enable Stripe Tax for live mode

---

## Quick Reference Commands

```bash
# Development
npm run dev              # Start Next.js
npx convex dev          # Start Convex (separate terminal)

# Database
npx convex dashboard    # Open Convex dashboard

# Deployment
npx convex deploy       # Deploy Convex functions
vercel                  # Deploy to Vercel

# Stripe
stripe listen --forward-to localhost:3000/api/stripe-webhook

# Testing
npm run test            # Unit tests
npm run test:e2e        # E2E tests
```

---

## Troubleshooting

### Convex not connecting
- Ensure `npx convex dev` is running
- Check NEXT_PUBLIC_CONVEX_URL in .env.local

### Clerk auth not working
- Verify API keys match Dashboard
- Check JWT template is configured for Convex

### Stripe webhooks not received
- Ensure Stripe CLI is forwarding to correct URL
- Check STRIPE_WEBHOOK_SECRET matches CLI output

### Emails not sending
- Verify Resend API key
- Check domain is verified (production)
- Check Resend dashboard for logs
