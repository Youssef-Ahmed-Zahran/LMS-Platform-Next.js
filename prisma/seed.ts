import { PrismaClient } from "../lib/generated/prisma/client.ts";
import { PrismaNeon } from "@prisma/adapter-neon";
import { neonConfig } from "@neondatabase/serverless";
import Stripe from "stripe";
import ws from "ws";

neonConfig.webSocketConstructor = ws;

const adapter = new PrismaNeon({
  connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({ adapter });

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: "2026-11-18.endive",
  typescript: true,
});

interface SeedCourse {
  title: string;
  slug: string;
  smallDescription: string;
  description: string;
  price: number;
  duration: number;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  category:
    | "Web Development"
    | "Mobile Development"
    | "Data Science"
    | "Machine Learning"
    | "AI"
    | "UI/UX"
    | "Digital Marketing"
    | "Business"
    | "Other";
  chapters: {
    title: string;
    lessons: { title: string; description: string }[];
  }[];
}

const COURSES: SeedCourse[] = [
  {
    title: "Full-Stack TypeScript & React Architecture",
    slug: "full-stack-typescript-react-architecture",
    smallDescription:
      "Design scalable full-stack web apps with strict TypeScript, React 19, and modern API patterns.",
    description:
      "<h2>Course Overview</h2><p>Master end-to-end type safety across your frontend, backend, and database layer. Build production-ready React applications with clean architecture and automated testing.</p><h3>What You Will Learn</h3><ul><li>Strict TypeScript patterns and discriminated unions</li><li>Server Components, Server Actions, and streaming UI</li><li>Schema validation with Zod and end-to-end error handling</li></ul>",
    price: 79,
    duration: 24,
    level: "INTERMEDIATE",
    category: "Web Development",
    chapters: [
      {
        title: "TypeScript Foundations for Scale",
        lessons: [
          {
            title: "Strict Compiler Configuration & Monorepo Setup",
            description: "Configure tsconfig for maximum type safety.",
          },
          {
            title: "Generics, Utility Types & Branded IDs",
            description: "Eliminate primitive obsession in domain models.",
          },
          {
            title: "Runtime Validation with Zod",
            description: "Bridge compile-time types and runtime API payloads.",
          },
        ],
      },
      {
        title: "Modern React Patterns",
        lessons: [
          {
            title: "Server vs Client Component Boundaries",
            description: "Keep bundles lean and data fetching close to the DB.",
          },
          {
            title: "Optimistic UI & Transitions",
            description: "Use useTransition and useOptimistic for snappy UX.",
          },
          {
            title: "Accessible Forms with React Hook Form",
            description: "Build validated multi-step forms without boilerplate.",
          },
        ],
      },
      {
        title: "Production Deployment & Observability",
        lessons: [
          {
            title: "Structured Logging & Error Boundaries",
            description: "Catch and trace failures gracefully in production.",
          },
          {
            title: "Caching Strategies & Revalidation",
            description: "Balance speed and freshness with tag-based caching.",
          },
        ],
      },
    ],
  },
  {
    title: "React Native & Expo: Cross-Platform Mobile Apps",
    slug: "react-native-expo-mobile-apps",
    smallDescription:
      "Build, animate, and ship iOS and Android apps from a single codebase using Expo Router.",
    description:
      "<h2>Build Native Mobile Apps</h2><p>Go from zero to App Store and Play Store submission using React Native, Expo SDK, native gestures, and offline-first storage.</p><ul><li>File-based navigation with Expo Router</li><li>60fps animations with Reanimated</li><li>Push notifications and deep linking</li></ul>",
    price: 69,
    duration: 18,
    level: "BEGINNER",
    category: "Mobile Development",
    chapters: [
      {
        title: "Getting Started with Expo",
        lessons: [
          {
            title: "Project Structure & Simulators",
            description: "Run your first app on iOS Simulator and Android Emulator.",
          },
          {
            title: "Core Native Components & Styling",
            description: "Master Flexbox layouts and responsive typography.",
          },
          {
            title: "File-Based Routing with Expo Router",
            description: "Build tabs, stacks, and modal screens cleanly.",
          },
        ],
      },
      {
        title: "Device APIs & Smooth Animations",
        lessons: [
          {
            title: "Gestures & Reanimated Transitions",
            description: "Create fluid swipeable cards and bottom sheets.",
          },
          {
            title: "Camera, Media & Local Storage",
            description: "Persist user preferences and handle permissions.",
          },
          {
            title: "Offline Sync & React Query",
            description: "Keep app state resilient on flaky mobile networks.",
          },
        ],
      },
      {
        title: "Shipping to the Stores",
        lessons: [
          {
            title: "EAS Build & Over-the-Air Updates",
            description: "Automate builds and push instant JS bugfixes.",
          },
          {
            title: "App Store & Play Store Submission",
            description: "Prepare screenshots, privacy manifests, and review notes.",
          },
        ],
      },
    ],
  },
  {
    title: "Python for Data Science & Visual Analytics",
    slug: "python-data-science-visual-analytics",
    smallDescription:
      "Analyze real-world datasets with Pandas, NumPy, and Seaborn to uncover actionable insights.",
    description:
      "<h2>Turn Raw Data Into Decisions</h2><p>Learn practical data wrangling, exploratory data analysis, statistical hypothesis testing, and publication-grade visualization in Python.</p><ul><li>Clean messy CSV, JSON, and SQL datasets with Pandas</li><li>Perform vectorized computations with NumPy</li><li>Tell compelling stories with Matplotlib and Seaborn</li></ul>",
    price: 49,
    duration: 16,
    level: "BEGINNER",
    category: "Data Science",
    chapters: [
      {
        title: "Data Wrangling with Pandas",
        lessons: [
          {
            title: "DataFrames, Indexing & Filtering",
            description: "Slice and query tabular data efficiently.",
          },
          {
            title: "Handling Missing Values & Outliers",
            description: "Imputation strategies and data quality checks.",
          },
          {
            title: "GroupBy, Merging & Pivot Tables",
            description: "Aggregate multi-million row datasets cleanly.",
          },
        ],
      },
      {
        title: "Exploratory Data Analysis & Visualization",
        lessons: [
          {
            title: "Distribution & Correlation Plots",
            description: "Spot trends, skew, and multicollinearity fast.",
          },
          {
            title: "Time-Series Resampling & Rolling Windows",
            description: "Analyze seasonality and moving averages.",
          },
          {
            title: "Interactive Dashboards with Plotly",
            description: "Share interactive charts with stakeholders.",
          },
        ],
      },
      {
        title: "Statistical Foundations",
        lessons: [
          {
            title: "A/B Testing & Confidence Intervals",
            description: "Measure experiment impact with p-values and power.",
          },
          {
            title: "Capstone: E-Commerce Cohort Analysis",
            description: "Build a full retention and revenue report.",
          },
        ],
      },
    ],
  },
  {
    title: "Applied Machine Learning with Scikit-Learn & XGBoost",
    slug: "applied-machine-learning-scikit-learn-xgboost",
    smallDescription:
      "Train, evaluate, and deploy supervised and unsupervised ML models on tabular and text data.",
    description:
      "<h2>From Features to Production Models</h2><p>Stop guessing hyperparameters. Learn rigorous cross-validation, feature engineering, gradient boosting, and model interpretability with SHAP.</p><ul><li>Prevent data leakage with Scikit-Learn Pipelines</li><li>Master XGBoost & LightGBM for tabular competitions</li><li>Deploy inference endpoints with FastAPI</li></ul>",
    price: 89,
    duration: 28,
    level: "INTERMEDIATE",
    category: "Machine Learning",
    chapters: [
      {
        title: "Feature Engineering & Pipelines",
        lessons: [
          {
            title: "Train/Validation/Test Splits & Leakage",
            description: "Design trustworthy evaluation harnesses.",
          },
          {
            title: "Encoding, Scaling & ColumnTransformer",
            description: "Build reproducible preprocessing pipelines.",
          },
          {
            title: "Handling Imbalanced Classification",
            description: "Precision-recall curves, thresholds, and class weights.",
          },
        ],
      },
      {
        title: "Tree Ensembles & Hyperparameter Tuning",
        lessons: [
          {
            title: "Random Forests vs Gradient Boosting",
            description: "Understand bias-variance tradeoffs in ensembles.",
          },
          {
            title: "XGBoost & Optuna Tuning",
            description: "Automate Bayesian hyperparameter search.",
          },
          {
            title: "Model Explainability with SHAP",
            description: "Explain individual predictions to business users.",
          },
        ],
      },
      {
        title: "Serving & Monitoring Models",
        lessons: [
          {
            title: "Packaging Models & FastAPI Serving",
            description: "Expose low-latency prediction endpoints.",
          },
          {
            title: "Detecting Data & Concept Drift",
            description: "Monitor model health after launch.",
          },
        ],
      },
    ],
  },
  {
    title: "Building Production AI Agents & RAG Systems",
    slug: "building-production-ai-agents-rag",
    smallDescription:
      "Architect reliable LLM applications using vector search, tool calling, structured outputs, and evals.",
    description:
      "<h2>Beyond Basic Chatbots</h2><p>Learn how to build production-grade AI systems that retrieve grounded knowledge, call external tools safely, and pass automated evaluation suites.</p><ul><li>Hybrid search (BM25 + embeddings) and reranking</li><li>Deterministic tool calling and agent loops</li><li>Automated LLM-as-a-judge evaluation pipelines</li></ul>",
    price: 99,
    duration: 22,
    level: "ADVANCED",
    category: "AI",
    chapters: [
      {
        title: "Retrieval-Augmented Generation (RAG)",
        lessons: [
          {
            title: "Chunking Strategies & Metadata Filtering",
            description: "Preserve document structure during ingestion.",
          },
          {
            title: "Vector Indexes & Hybrid Search",
            description: "Combine semantic similarity with keyword precision.",
          },
          {
            title: "Cross-Encoder Reranking & Citations",
            description: "Boost answer accuracy and ground every claim.",
          },
        ],
      },
      {
        title: "Tool Use & Agentic Workflows",
        lessons: [
          {
            title: "Structured Outputs & Function Calling",
            description: "Enforce JSON schemas for reliable integrations.",
          },
          {
            title: "Multi-Step Planning & Guardrails",
            description: "Bound retries, latency, and token budgets.",
          },
          {
            title: "Human-in-the-Loop Approvals",
            description: "Gate high-impact actions safely.",
          },
        ],
      },
      {
        title: "Evaluations & Observability",
        lessons: [
          {
            title: "Building Golden Datasets",
            description: "Measure retrieval recall and answer faithfulness.",
          },
          {
            title: "Tracing Latency & Token Costs",
            description: "Optimize prompt caching and model routing.",
          },
        ],
      },
    ],
  },
  {
    title: "UI/UX Design Systems with Figma",
    slug: "ui-ux-design-systems-figma",
    smallDescription:
      "Create scalable component libraries, design tokens, and responsive prototypes in Figma.",
    description:
      "<h2>Design Like a Product Team</h2><p>Learn how top product designers structure Figma files, build accessible color & typography tokens, and hand off pixel-accurate specs to engineers.</p><ul><li>Variables, Auto Layout 5.0, and component variants</li><li>WCAG contrast and accessible interaction states</li><li>Developer handoff and Tailwind token mapping</li></ul>",
    price: 59,
    duration: 14,
    level: "BEGINNER",
    category: "UI/UX",
    chapters: [
      {
        title: "Foundations & Visual Hierarchy",
        lessons: [
          {
            title: "Spacing Scales, Grids & Typography",
            description: "Create rhythm and clarity on any screen size.",
          },
          {
            title: "Color Systems & Dark Mode Tokens",
            description: "Use Figma Variables for effortless theming.",
          },
          {
            title: "Accessibility & Contrast Checks",
            description: "Design inclusive interfaces that meet WCAG AA.",
          },
        ],
      },
      {
        title: "Scalable Component Architecture",
        lessons: [
          {
            title: "Auto Layout Mastery",
            description: "Build cards, navbars, and modals that reflow cleanly.",
          },
          {
            title: "Component Properties & Variants",
            description: "Avoid bloated libraries with smart component APIs.",
          },
          {
            title: "Interactive Prototyping & Micro-Interactions",
            description: "Test flows with realistic user feedback.",
          },
        ],
      },
      {
        title: "Engineering Handoff",
        lessons: [
          {
            title: "Documenting Specs & Edge States",
            description: "Cover loading, empty, and error states clearly.",
          },
          {
            title: "Syncing Design Tokens to Code",
            description: "Bridge Figma variables to CSS custom properties.",
          },
        ],
      },
    ],
  },
  {
    title: "Growth & Performance Digital Marketing",
    slug: "growth-performance-digital-marketing",
    smallDescription:
      "Master SEO, paid acquisition, conversion rate optimization, and analytics attribution.",
    description:
      "<h2>Repeatable Customer Acquisition</h2><p>Learn how to build a full-funnel growth engine—from technical SEO and high-converting landing pages to Meta/Google Ads and lifecycle email automation.</p><ul><li>Keyword research and content clusters that rank</li><li>Paid ad creative testing and ROAS optimization</li><li>GA4 event tracking and funnel diagnostics</li></ul>",
    price: 45,
    duration: 12,
    level: "BEGINNER",
    category: "Digital Marketing",
    chapters: [
      {
        title: "Organic Search & Content Strategy",
        lessons: [
          {
            title: "Search Intent & Keyword Mapping",
            description: "Target high-intent terms that actually convert.",
          },
          {
            title: "On-Page & Technical SEO Essentials",
            description: "Fix Core Web Vitals, schema markup, and internal links.",
          },
          {
            title: "Landing Page Copywriting",
            description: "Write clear value propositions and social proof.",
          },
        ],
      },
      {
        title: "Paid Acquisition & Creative Testing",
        lessons: [
          {
            title: "Google Search & Shopping Campaigns",
            description: "Structure ad groups and negative keywords.",
          },
          {
            title: "Meta Ads Creative Frameworks",
            description: "Test hooks, angles, and UGC at scale.",
          },
          {
            title: "Budget Pacing & CAC Payback",
            description: "Scale winners without burning margin.",
          },
        ],
      },
      {
        title: "Analytics & Retention",
        lessons: [
          {
            title: "GA4 Funnels & UTM Governance",
            description: "Track every touchpoint accurately.",
          },
          {
            title: "Email Lifecycle & Win-Back Flows",
            description: "Increase LTV with automated onboarding sequences.",
          },
        ],
      },
    ],
  },
  {
    title: "SaaS Product Strategy & Unit Economics",
    slug: "saas-product-strategy-unit-economics",
    smallDescription:
      "Validate B2B/B2C SaaS ideas, design pricing tiers, and master SaaS metrics like NRR and LTV.",
    description:
      "<h2>Build a Sustainable Software Business</h2><p>Whether you are a founder or product manager, learn how to discover high-willingness-to-pay problems, price your product, and manage SaaS unit economics.</p><ul><li>Customer discovery interviews without leading questions</li><li>Value-based pricing and packaging</li><li>MRR, churn, CAC payback, and Net Revenue Retention</li></ul>",
    price: 55,
    duration: 10,
    level: "INTERMEDIATE",
    category: "Business",
    chapters: [
      {
        title: "Discovery & Positioning",
        lessons: [
          {
            title: "Finding Hair-on-Fire Problems",
            description: "Run effective customer interviews using The Mom Test.",
          },
          {
            title: "Competitive Positioning & Differentiation",
            description: "Carve out a clear category wedge.",
          },
          {
            title: "MVP Scoping & Launch Playbook",
            description: "Ship the smallest lovable product in weeks.",
          },
        ],
      },
      {
        title: "Pricing, Packaging & Metrics",
        lessons: [
          {
            title: "Value Metrics & Tier Design",
            description: "Align price with customer outcomes.",
          },
          {
            title: "Decoding MRR, Churn & NRR",
            description: "Spot retention leaks before growth stalls.",
          },
          {
            title: "Go-to-Market: PLG vs Sales-Led",
            description: "Choose the right motion for your ACV.",
          },
        ],
      },
    ],
  },
  {
    title: "PostgreSQL Performance, Indexing & Query Tuning",
    slug: "postgresql-performance-indexing-tuning",
    smallDescription:
      "Go deep into EXPLAIN ANALYZE, B-tree/GIN indexes, connection pooling, and zero-downtime migrations.",
    description:
      "<h2>Master Postgres Internals</h2><p>Stop treating your database as a black box. Learn how Postgres executes queries, when indexes help or hurt, and how to scale write-heavy workloads.</p><ul><li>Read EXPLAIN (ANALYZE, BUFFERS) like a pro</li><li>Composite, partial, covering, and GIN indexes</li><li>Locking, MVCC, and safe schema migrations</li></ul>",
    price: 75,
    duration: 15,
    level: "ADVANCED",
    category: "Web Development",
    chapters: [
      {
        title: "Query Planning & Execution",
        lessons: [
          {
            title: "Reading EXPLAIN ANALYZE Output",
            description: "Identify sequential scans, sorts, and hash joins.",
          },
          {
            title: "Statistics, Cardinality & Planner Hints",
            description: "Understand why the planner picks a plan.",
          },
          {
            title: "N+1 Queries & Efficient Pagination",
            description: "Replace slow OFFSET pagination with keyset cursors.",
          },
        ],
      },
      {
        title: "Indexing & Concurrency",
        lessons: [
          {
            title: "B-Tree, Partial & Covering Indexes",
            description: "Design indexes for real query predicates.",
          },
          {
            title: "JSONB & Full-Text Search with GIN",
            description: "Index semi-structured data without slowing writes.",
          },
          {
            title: "MVCC, Vacuum & Zero-Downtime Migrations",
            description: "Avoid table locks during production deploys.",
          },
        ],
      },
    ],
  },
  {
    title: "Deep Learning & Computer Vision with PyTorch",
    slug: "deep-learning-computer-vision-pytorch",
    smallDescription:
      "Implement CNNs, Vision Transformers, transfer learning, and object detection pipelines in PyTorch.",
    description:
      "<h2>Modern Vision Models from Scratch</h2><p>Build a rock-solid intuition for backpropagation, convolutional architectures, Vision Transformers (ViT), and mixed-precision GPU training.</p><ul><li>PyTorch tensors, autograd, and custom DataLoaders</li><li>Fine-tuning pretrained backbones for classification & detection</li><li>Exporting models to ONNX for fast inference</li></ul>",
    price: 95,
    duration: 26,
    level: "ADVANCED",
    category: "Machine Learning",
    chapters: [
      {
        title: "PyTorch Core Mechanics",
        lessons: [
          {
            title: "Tensors, Broadcasting & Autograd",
            description: "Understand computational graphs under the hood.",
          },
          {
            title: "Custom Datasets & Augmentations",
            description: "Build fast multi-worker image pipelines.",
          },
          {
            title: "Training Loops & Mixed Precision (AMP)",
            description: "Train 2x faster with FP16/BF16.",
          },
        ],
      },
      {
        title: "Vision Architectures & Deployment",
        lessons: [
          {
            title: "ResNets & Transfer Learning",
            description: "Fine-tune pretrained weights on small datasets.",
          },
          {
            title: "Vision Transformers (ViT) Explained",
            description: "Patch embeddings and self-attention for images.",
          },
          {
            title: "ONNX Export & Edge Inference",
            description: "Quantize and benchmark latency in production.",
          },
        ],
      },
    ],
  },
];

async function main() {
  // 1. Find an admin user (or fall back to the first user in the DB)
  const adminUser =
    (await prisma.user.findFirst({
      where: { role: "admin" },
      select: { id: true, email: true },
    })) ??
    (await prisma.user.findFirst({
      select: { id: true, email: true },
    }));

  if (!adminUser) {
    throw new Error(
      "No users found in the database. Please sign up / create a user first.",
    );
  }

  // 2. Reuse an existing course's fileKey if one exists so thumbnails work out of the box
  const existingWithKey = await prisma.course.findFirst({
    where: { fileKey: { not: "" } },
    select: { fileKey: true },
  });
  const defaultFileKey = existingWithKey?.fileKey ?? "";

  console.log(
    `Seeding ${COURSES.length} courses for user ${adminUser.email} (fileKey="${defaultFileKey || "<placeholder>"}")...`,
  );

  let created = 0;
  let skipped = 0;

  for (const item of COURSES) {
    const exists = await prisma.course.findUnique({
      where: { slug: item.slug },
      select: { id: true },
    });

    if (exists) {
      console.log(`  [skip] ${item.slug} already exists`);
      skipped++;
      continue;
    }

    // Create Stripe Product + Price so checkout works for each course
    const product = await stripe.products.create({
      name: item.title,
      description: item.smallDescription,
      metadata: { slug: item.slug },
    });

    const price = await stripe.prices.create({
      product: product.id,
      unit_amount: Math.round(item.price * 100),
      currency: "usd",
    });

    await prisma.course.create({
      data: {
        title: item.title,
        slug: item.slug,
        smallDescription: item.smallDescription,
        description: item.description,
        fileKey: defaultFileKey,
        price: item.price,
        duration: item.duration,
        level: item.level,
        category: item.category,
        status: "PUBLISHED",
        userId: adminUser.id,
        stripePriceId: price.id,
        chapters: {
          create: item.chapters.map((ch, chIdx) => ({
            title: ch.title,
            position: chIdx + 1,
            lessons: {
              create: ch.lessons.map((lesson, lIdx) => ({
                title: lesson.title,
                description: lesson.description,
                position: lIdx + 1,
              })),
            },
          })),
        },
      },
    });

    console.log(
      `  [created] ${item.title} ($${item.price}, ${item.chapters.length} chapters)`,
    );
    created++;
  }

  console.log(`\nDone! Created ${created} courses, skipped ${skipped}.`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
