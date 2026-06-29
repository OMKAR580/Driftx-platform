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
- `ADMIN_USERNAME` (optional; defaults to the email local-part during seed)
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

## Phase 5: Razorpay Payment Integration (Completed)

Phase 5 has integrated real Razorpay test-mode payments for the ticket booking flow.

### Configuration
Update your `.env` file with these keys from your Razorpay Dashboard (Test Mode):
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `NEXT_PUBLIC_RAZORPAY_KEY_ID` (same as Key ID)

### Razorpay Dashboard Setup (Important for UPI/QR)
If UPI QR or specific UPI apps (Google Pay, PhonePe, Paytm) do not appear in the Razorpay Checkout popup:
1. Go to your **Razorpay Dashboard** -> **Settings** -> **Payment Methods**.
2. Ensure that **UPI** is enabled.
3. Keep in mind that **Desktop** views may prioritize QR scans, whereas **Mobile** views will prioritize deep-linking to installed UPI apps.
4. Test mode may occasionally limit certain UPI intent flows depending on account verification state.

### Flow
1. **Create Order**: `POST /api/bookings/create-order`
   - Recalculates price on server (Event + Ticket + Zone + 5% Fee).
   - Creates a database record and a Razorpay order.
2. **Checkout**: Opens Razorpay standard checkout UI prefilled with user details.
3. **Verify**: `POST /api/bookings/verify-payment`
   - Verifies the HMAC signature server-side using your secret.
   - Marks booking as `PAID` and confirms the seat only on success.
4. **Confirmation**: Displays a verified payment success screen with Razorpay Reference.

*Note: Phase 6 has now added QR ticket generation and email delivery.*

---

## Phase 6: Digital QR Ticket & Email Delivery

Phase 6 implements the secure digital ticket pass generation and email delivery after successful Razorpay verification.

### Configuration
Update your `.env` file with these new keys for Phase 6:
- `TICKET_SIGNING_SECRET` (Use openssl rand -base64 32 to generate a strong secret)
- `RESEND_API_KEY` (Optional: If configured, sends an email ticket automatically via Resend)
- `EMAIL_FROM` (Optional: Defaults to tickets@driftxindia.com)

### Flow
1. **Verified Success**: After `POST /api/bookings/verify-payment` successfully validates the Razorpay signature and updates the DB, a secure HMAC SHA-256 token is generated containing the booking details.
2. **Email Delivery**: If `RESEND_API_KEY` is present, it attempts to send the digital ticket to the user via email instantly without blocking the response.
3. **Digital Pass UI**: The frontend presents a premium digital pass featuring the `react-qr-code` scanner, pointing to the verification page.
4. **Verification**: Scan the QR code or click "Verify Online" to open `/verify-ticket?token=...`, which securely decodes the ticket server-side and displays whether the ticket is valid, invalid, or tampered with.

*Note: Apple Wallet and Google Wallet integration are scheduled for a future phase.*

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
