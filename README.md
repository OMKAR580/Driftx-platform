## DriftX India — Website + Platform (Full-stack)

Live site: https://driftx-chi.vercel.app

Premium, cinematic, futuristic motorsport-event platform for DriftX India:

- **Public site**: hero + narrative sections, GSAP reveals, smooth scroll, selective 3D (R3F)
- **Lead capture**: inquiries, registrations, booking leads (stored in Postgres)
- **Admin**: secure session-based login + dashboard to triage/update statuses
- **Payments (scaffold)**: order/transaction models + server-side integration points (gateway-ready)

---

## Tech stack

- **Next.js** (App Router) + **TypeScript**
- **Tailwind CSS** (CSS-first config)
- **GSAP**, **Lenis** (smooth scroll), **Framer Motion** (targeted UI animation)
- **Three.js / React Three Fiber** (controlled 3D highlight sections only)
- **PostgreSQL** + **Prisma ORM v7** (driver adapter setup)
- **Zod** validation + server actions
- **iron-session** (encrypted cookie sessions) + **Argon2** password hashing

---

## Setup

### 1) Install

```bash
cd driftx
npm install
```

### 2) Environment variables

Copy `.env.example` → `.env` and fill values.

Required:

- `DATABASE_URL`
- `SESSION_SECRET`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

### 3) Start Postgres (local)

Example connection string:

```text
postgresql://postgres:postgres@localhost:5432/driftx?schema=public
```

### 4) Prisma (migrations + seed admin)

```bash
npm run db:migrate
npm run db:seed
```

### 5) Run dev server

```bash
npm run dev
```

Open `http://localhost:3000`

Admin login: `http://localhost:3000/admin/login`

---

## Real media integration (CRITICAL)

Put CEO-provided photos/videos here:

- `public/media/hero/` (cinematic hero image or muted loop)
- `public/media/gallery/` (proof: crowd, scale, sponsor visibility, track ops)

Update media references in:

- `src/content/site.ts`

Placeholders currently live in:

- `public/media/placeholders/` (SVGs you can swap out)

---

## Payments: how to integrate a real Indian gateway (Razorpay-ready pattern)

Current scaffold:

- `PaymentOrder`, `PaymentTransaction` models in `prisma/schema.prisma`
- `POST /api/payments/create` creates a pending order (server-side)
- `POST /api/payments/webhook` is a webhook-ready skeleton

To integrate Razorpay cleanly:

- Create provider order **server-side** and store `providerOrderId`
- Collect payment on the client using the provider’s checkout UI
- Verify signature **server-side** (do not trust client success callbacks)
- Update `PaymentOrder.status` and write a `PaymentTransaction` row
- Implement webhook verification with `PAYMENT_WEBHOOK_SECRET`

---

## Security notes (production checklist)

- **HTTPS only** in production
- `SESSION_SECRET` must be strong and rotated if leaked
- Use **secure cookies** (already enabled in prod)
- Add a real shared rate limiter (Redis/Upstash) for multi-instance deployments
- Add bot protection (Turnstile/hCaptcha) to public forms
- Restrict admin access (IP allow-list / SSO) if required for ops teams

---

## Useful commands

```bash
npm run dev
npm run build
npm run lint

npm run db:migrate
npm run db:seed
npm run db:studio
```

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
