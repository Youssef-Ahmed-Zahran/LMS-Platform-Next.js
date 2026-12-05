# 🎓 Full-Stack LMS Platform

A production-grade, full-stack **Learning Management System (LMS)** engineered with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Prisma 7 + Neon Serverless PostgreSQL**, **Better Auth**, **Arcjet Security**, **AWS S3 / Tigris Presigned Uploads**, and **Stripe**.

Built with a focus on **enterprise-grade security**, **zero-bottleneck media streaming/uploads**, **type-safe architecture**, and a **modern, interactive UI** powered by Tailwind CSS v4, Framer Motion, GSAP, Three.js, and Tiptap.

---

## ✨ Key Features

### 👨‍🎓 Student Experience
- **Course Discovery & Filtering:** Browse published courses by category, search, and view rich course landing pages.
- **Interactive Video Player & Progress Tracking:** Stream course lessons smoothly, mark lessons as completed, and track overall course progress in real time.
- **Secure Enrollment & Checkout:** Seamless **Stripe Checkout** integration with webhook-verified enrollment fulfillment.
- **Celebratory UX:** Confetti feedback on lesson/course completion (`canvas-confetti`) and responsive dark/light theme support (`next-themes`).

### 🛠️ Instructor & Admin Studio
- **Drag-and-Drop Curriculum Builder:** Reorder chapters and lessons effortlessly using `@dnd-kit` with optimistic UI updates.
- **Rich Text Authoring:** Full-featured **Tiptap** editor for crafting formatted course and lesson descriptions.
- **Direct-to-Cloud Video & Asset Uploads:** Drag-and-drop file uploads (`react-dropzone`) using **S3 Presigned URLs**—files stream directly from the browser to S3/Tigris without passing through the Next.js server.
- **Analytics & Management Dashboard:** Visualized enrollment and revenue metrics with **Recharts** and data tables powered by **TanStack Table**.

---

## 🛡️ Security & Protection Architecture

Security is enforced at multiple layers—from the edge proxy down to the database:

- **Edge Bot & Attack Protection (`proxy.ts` + Arcjet):**
  - Every request passes through **Arcjet** (`detectBot` in `LIVE` mode + `isSpoofedBot` inspection) before reaching routing or auth logic.
  - Allows legitimate search engines, uptime monitors, link previews, and Stripe webhooks while blocking malicious bots and spoofed traffic with `403 Forbidden`.
- **Authentication & RBAC (Better Auth + Resend):**
  - Powered by **Better Auth** with Email OTP (`input-otp` + **Resend**) and OAuth support.
  - Optimistic session cookie gating at the proxy level for `/admin` routes, backed by strict server-side session and role verification.
- **Type-Safe Environment & Input Validation:**
  - Runtime environment validation via `@t3-oss/env-nextjs` and **Zod v4**—the app fails fast if any required secret or key is missing.
  - All form inputs and API payloads are validated with **React Hook Form** + **Zod**.
- **Payment Integrity:**
  - **Stripe** webhook signature verification ensures enrollments are only granted after confirmed payment events.

---

## 🎥 Video & Media Upload Pipeline

1. **Client Request:** The instructor selects a video or thumbnail via `react-dropzone`.
2. **Presigned URL Generation (`/api/s3/*`):** The Next.js API route authenticates the admin session and generates a short-lived **AWS S3 Presigned URL** via `@aws-sdk/s3-request-presigner`.
3. **Direct Cloud Upload:** The browser uploads the file directly to **AWS S3 / Tigris**, eliminating server memory/bandwidth bottlenecks and supporting large video files.
4. **Metadata Persistence:** Once uploaded, the object key is saved to **Neon PostgreSQL** via **Prisma**.

---

## 🧰 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js 16.4 (App Router), React 19.3, TypeScript 5 |
| **Styling & Motion** | Tailwind CSS v4, shadcn/ui, Framer Motion, GSAP, Three.js / React Three Fiber |
| **Database & ORM** | Neon Serverless PostgreSQL, Prisma 7 (`@prisma/adapter-neon`) |
| **Authentication** | Better Auth, Resend (Email OTP) |
| **Security** | Arcjet (Bot Detection, Rate Limiting, Shield), Zod v4, `@t3-oss/env-nextjs` |
| **Storage** | AWS S3 / Tigris (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`) |
| **Payments** | Stripe Checkout & Webhooks |
| **Rich Text & DnD** | Tiptap v3, `@dnd-kit` |
| **Charts & Tables** | Recharts, TanStack React Table |
| **Testing** | Vitest, React Testing Library, jsdom |

---

## 🚀 Getting Started

### 1. Clone & Install
```bash
git clone https://github.com/Youssef-Ahmed-Zahran/LMS-Platform-Next.js.git
cd LMS-Platform-Next.js
pnpm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory and configure your credentials:
- `DATABASE_URL` (Neon PostgreSQL connection string)
- `BETTER_AUTH_SECRET` & `BETTER_AUTH_URL`
- `ARCJET_KEY`
- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `AWS_ENDPOINT_URL_S3`, `NEXT_PUBLIC_S3_BUCKET_NAME_IMAGES`
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
- `RESEND_API_KEY`

### 3. Database Setup & Run
```bash
pnpm prisma generate
pnpm prisma db push
pnpm dev
```

### 4. Useful Scripts
```bash
pnpm build       # Generate Prisma client & build for production
pnpm lint        # Run ESLint
pnpm test        # Run Vitest unit & integration tests
```

---

## 👨‍💻 Author

**Youssef Ahmed Zahran**  
GitHub: [@Youssef-Ahmed-Zahran](https://github.com/Youssef-Ahmed-Zahran)
