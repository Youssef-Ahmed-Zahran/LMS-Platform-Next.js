# 🎓 Full-Stack LMS Platform

A full-stack **Learning Management System (LMS)** built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Prisma 7**, featuring direct-to-cloud media uploads, **S3 Multipart Uploads**, multi-layer security, and integrated **Stripe** payment processing.

---

## 🎬 Live Demo & Video Walkthrough

> 🔗 **Live Production Demo:** [https://lms-platform-next-js.vercel.app/](https://lms-platform-next-js.vercel.app/)

<!-- Add a short video walkthrough or GIF demonstrating the multipart video upload pipeline here -->

---

## 📸 Screenshots & UI Preview

<!-- Replace with actual screenshots of your application -->
- **Landing Page**
- **Student Course Page**
- **Instructor Dashboard**
- **Course Curriculum Builder**
- **Video Upload Interface**
- **Analytics Dashboard**

---

## ✨ Key Features

### 👨‍🎓 Student Experience
- **Course Discovery & Filtering:** Browse published courses by category, search, and view rich course landing pages.
- **Interactive Video Player & Progress Tracking:** Stream course lessons smoothly, mark lessons as completed, and track overall course progress.
- **Secure Enrollment & Checkout:** Seamless **Stripe Checkout** integration with webhook-verified enrollment fulfillment.
- **Celebratory UX:** Confetti feedback on lesson/course completion (`canvas-confetti`) and responsive dark/light theme support (`next-themes`).

### 🛠️ Instructor & Admin Studio
- **UI Architecture:** Modern, accessible UI components built with **shadcn/ui** and **Base UI**, responsive layouts styled with **Tailwind CSS v4**, interactive animations powered by **Framer Motion** and **GSAP**, and 3D experiences using **Three.js** and **React Three Fiber**.
- **Drag-and-Drop Curriculum Builder:** Reorder chapters and lessons effortlessly using `@dnd-kit` with optimistic UI updates.
- **Rich Text Authoring:** Full-featured **Tiptap** editor for crafting formatted course and lesson descriptions.
- **Direct-to-Cloud Media & Chunked Video Uploads:** Drag-and-drop uploads (`react-dropzone`) directly to **AWS S3 / Tigris**—video file bytes bypass the Next.js server, while upload initialization and part signing are handled by Next.js API routes.
- **Analytics & Management Dashboard:** Visualized enrollment and revenue metrics with **Recharts** and data tables powered by **TanStack Table**.

---

## 🛡️ System Architecture & Security

Security is enforced at multiple layers—from the edge proxy down to the database:

- **Edge Bot & Attack Protection (`proxy.ts` + Arcjet):**
  - Requests routed through `proxy.ts` are inspected by **Arcjet** (`detectBot` in `LIVE` mode + `isSpoofedBot` inspection) before reaching routing or auth logic.
  - Allows legitimate search engines, uptime monitors, link previews, and Stripe webhooks while blocking malicious bots and spoofed traffic with `403 Forbidden`.
- **Authentication & RBAC (Better Auth + Resend):**
  - Powered by **Better Auth** with Email OTP (`input-otp` + **Resend**) and GitHub OAuth support.
  - Optimistic session cookie gating at the proxy level for `/admin` routes, backed by strict server-side session and role verification.
- **Type-Safe Environment & Input Validation:**
  - Runtime environment validation via `@t3-oss/env-nextjs` and **Zod v4**—the app fails fast if any required secret or key is missing.
  - All form inputs and API payloads are validated with **React Hook Form** + **Zod**.
- **Payment Integrity:**
  - **Stripe** webhook signature verification ensures enrollments are only granted after confirmed payment events.

---

## 🎥 Video & Media Upload Pipeline

### 🖼️ Images & Thumbnails (Presigned URLs)
- Course thumbnails and static assets are uploaded directly from the browser to **AWS S3 / Tigris** using short-lived **Presigned URLs** (`/api/s3/upload`), keeping the Next.js server out of the binary data path.
- Every uploaded asset is assigned a unique **UUID-based object key** to prevent filename collisions and ensure clean bucket organization.

### 🎬 Course Videos (Chunked Multipart Upload)
Large video files are handled via a resilient **S3 Multipart Chunked Upload** pipeline (`/api/s3/multipart/*`):

- **Maximum supported video size:** Up to **5GB**.
- **Dynamic chunk sizing:** Chunk sizes scale dynamically based on the file size.
- **Direct browser-to-cloud transfer:** Video file bytes are uploaded directly from the browser to S3/Tigris, while Next.js API routes handle session authentication, upload initialization, and per-part presigned URL signing.
- **Per-part `ETag` tracking:** Each uploaded chunk records its `ETag` and `PartNumber` for reliable assembly.
- **Lifecycle management:**
  1. **Initialize (`/api/s3/multipart/init`):** Authenticates the admin session, initiates a multipart upload with S3/Tigris, and returns a unique `uploadId` and UUID-scoped object `key`.
  2. **Chunked Part Signing & Upload (`/api/s3/multipart/parts`):** Splits the video into chunks on the client, requests presigned URLs per `partNumber` + `uploadId`, and uploads each chunk directly to S3 with per-part `ETag` tracking.
  3. **Complete (`/api/s3/multipart/complete`):** Assembles all uploaded parts (`PartNumber` + `ETag`) into the final video object in S3 and persists the key to **Neon PostgreSQL** via **Prisma**.
  4. **Abort (`/api/s3/multipart/abort`):** Safely aborts and cleans up incomplete multipart uploads if cancelled or interrupted.

---

## 🧪 Testing & Quality Assurance

The project uses **Vitest**, **React Testing Library**, and **jsdom** for fast unit and component testing:

- **Schema Validation Tests:** Verifies Zod v4 course and lesson schemas (`schemas/__tests__/course.test.ts`).
- **Business Logic Tests:** Tests course filtering and query utilities (`lib/__tests__/course-filters.test.ts`).
- **Component Tests:** Tests interactive UI components such as profile forms (`app/profile/_components/__tests__/ProfileForm.test.tsx`).

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch
```

---

## 🧰 Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework** | Next.js 16.4 (App Router), React 19.3, TypeScript 5 |
| **Styling & UI** | Tailwind CSS v4, shadcn/ui, Base UI, Framer Motion, GSAP, Three.js / React Three Fiber |
| **Database & ORM** | Neon Serverless PostgreSQL, Prisma 7 (`@prisma/adapter-neon`) |
| **Authentication** | Better Auth, Resend (Email OTP) |
| **Security** | Arcjet (Bot Detection, Rate Limiting, Shield), Zod v4, `@t3-oss/env-nextjs` |
| **Storage** | AWS S3 / Tigris (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, Multipart Uploads) |
| **Payments** | Stripe Checkout & Webhooks |
| **Rich Text & DnD** | Tiptap v3, `@dnd-kit` |
| **Charts & Tables** | Recharts, TanStack React Table |
| **Testing** | Vitest, React Testing Library, jsdom |

---
## 📁 Project Structure

```text
├── app/                # Next.js App Router pages, layouts, and API routes
│   ├── admin/          # Instructor & admin studio routes
│   ├── api/            # API endpoints (auth, S3 presigned/multipart, Stripe webhooks)
│   └── profile/        # Student profile & settings
├── components/         # Reusable UI components (shadcn/ui, Base UI, custom)
├── lib/                # Core utilities, env validation, Prisma client, S3 helpers
├── prisma/             # Prisma schema and database migrations
├── schemas/            # Zod v4 validation schemas
└── proxy.ts            # Edge proxy for Arcjet protection and route gating
```

---

## 👨‍💻 Author & License

**Youssef Ahmed Zahran**  
GitHub: [@Youssef-Ahmed-Zahran](https://github.com/Youssef-Ahmed-Zahran)
