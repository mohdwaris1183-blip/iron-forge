# IronForge Gym — PRD

## Original Problem Statement
Build a fully responsive, high-performance gym/fitness center website (premium dark
aesthetic) with marketing pages (Home, Classes, Membership, Trainers, Contact, Blog),
auth, membership payments, class booking, BMI calculator, newsletter, FAQ and dashboard.

## Architecture
- **Frontend**: React 19 + Tailwind + Shadcn UI components + lucide-react icons.
  Routes: `/`, `/classes`, `/membership`, `/trainers`, `/contact`, `/blog`,
  `/dashboard`, `/checkout/success`.
- **Backend**: FastAPI (`/app/backend/server.py`) — all routes under `/api`.
- **Database**: MongoDB (`ironforge_gym`). Collections: `users`, `classes`,
  `trainers`, `blog`, `bookings`, `newsletter`, `contact_messages`,
  `payment_transactions`.
- **Auth**: JWT (PyJWT, HS256) + bcrypt. Cookies are HttpOnly, Secure,
  SameSite=None for cross-origin via ingress.
- **Payments**: Stripe via `emergentintegrations` (test key `sk_test_emergent`).

## User Personas
1. **Fitness newcomer** — needs reassurance, free trial, BMI tool.
2. **Serious athlete** — needs class schedule, coach specialties, custom programming.
3. **Corporate wellness buyer** — needs comparison table, group rates.

## Core Requirements (static)
- Premium dark aesthetic, Oswald headings, electric blue (#0066FF) accents
- Marketing pages: Home, Classes, Membership, Trainers, Contact, Blog
- Auth (email/password), Member dashboard, Booking system
- Stripe checkout for 3 tiers × monthly/annual
- BMI calculator, Newsletter, Contact form
- Responsive, accessible, animated micro-interactions

## What's Been Implemented (2026-02)
- **Backend**:
  - JWT auth (`/auth/register|login|logout|me|refresh`) with bcrypt + httpOnly cookies
  - Seeded admin + sample member; brute-force-friendly with unique email index
  - Content endpoints: `/classes`, `/trainers`, `/blog`, `/schedule`, `/stats`
  - Bookings: create / list-mine / delete (auth-protected)
  - Newsletter & Contact form
  - Stripe Checkout: create session, status polling with cached fallback, webhook
  - Membership granted on successful payment via `payment_transactions` cross-ref
- **Frontend**:
  - Sticky glass navbar with mobile menu, auth modal (login/register)
  - Homepage: hero (parallax bg), about (counters), classes (filterable bento),
    pricing (monthly/annual toggle), trainers, testimonials, BMI calculator,
    blog preview, FAQ accordion, CTA banner, footer with newsletter
  - Schedule page with weekly grid + booking dialog
  - Trainers page with full profile cards + certifications
  - Membership page with comparison table + corporate/freeze callouts
  - Blog page with category filter + search
  - Contact page with map iframe + form + interest dropdown
  - Member dashboard with bookings list (cancel) + tier display
  - Checkout success page with poll-based payment verification
  - Scroll reveal hook + animated stat counters + glow-pulse CTAs

## Prioritized Backlog

### P1 (next iteration)
- Trainer 1-on-1 booking calendar
- Dark/light mode toggle
- Live workout streaming page (Premium tier)
- Stripe subscription model (currently one-time checkout)
- Password reset flow end-to-end (token email delivery via Resend)
- Class waitlist when full

### P2 (later)
- Before/After transformation slider component
- Virtual 360° gym tour
- Workout tracker (Strava/Apple Health) integration
- Push notifications for class reminders
- Referral program "Give $20, Get $20"
- Cookie consent banner (GDPR)
- PWA + service worker for offline

## Test Credentials
See `/app/memory/test_credentials.md`.
