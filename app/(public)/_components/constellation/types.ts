export interface ConstellationLesson {
  id: string;
  title: string;
  completed: boolean;
}

export interface ConstellationChapter {
  id: string;
  title: string;
  duration: string;
  description: string;
  progressPercent: number;
  state: "done" | "active" | "next";
  lessons: ConstellationLesson[];
}

export interface ConstellationRuntimeState {
  cur: number;
  u: number;
  activeIndex: number;
  activeLitCount: number;
  activeTotalLessons: number;
  weights: number[];
}

export interface ConstellationStationMeta {
  index: number;
  ui: number;
  chapter: ConstellationChapter;
}

export const LMS_STUDIO_BRANDING_PLANETS: ConstellationChapter[] = [
  {
    id: "brand-curiosity",
    title: "Curiosity Ignited",
    duration: "All Ages",
    description:
      "Start at any age or stage. Big ideas unfold into clear, visual journeys that anyone can grasp from day one.",
    progressPercent: 100,
    state: "active",
    lessons: [
      { id: "b1-1", title: "Curious Beginners", completed: true },
      { id: "b1-2", title: "Visual Clarity", completed: true },
      { id: "b1-3", title: "Zero Gatekeeping", completed: true },
      { id: "b1-4", title: "Day-One Confidence", completed: true },
    ],
  },
  {
    id: "brand-focus",
    title: "Calm, Focused Craft",
    duration: "Deep Focus",
    description:
      "A distraction-free cinema studio designed for real thinking—no noisy feeds, just pure creative momentum.",
    progressPercent: 100,
    state: "active",
    lessons: [
      { id: "b2-1", title: "Cinema HD Studio", completed: true },
      { id: "b2-2", title: "Quiet Interface", completed: true },
      { id: "b2-3", title: "Structured Notes", completed: true },
      { id: "b2-4", title: "Deep Flow State", completed: true },
    ],
  },
  {
    id: "brand-mastery",
    title: "Guided Mastery Paths",
    duration: "Step by Step",
    description:
      "Every lesson connects into a deliberate arc—guiding students, builders, and career switchers toward fluency.",
    progressPercent: 100,
    state: "active",
    lessons: [
      { id: "b3-1", title: "Connected Arcs", completed: true },
      { id: "b3-2", title: "Clear Milestones", completed: true },
      { id: "b3-3", title: "Active Recall", completed: true },
      { id: "b3-4", title: "Lasting Fluency", completed: true },
    ],
  },
  {
    id: "brand-builders",
    title: "Built for Real Builders",
    duration: "Learn by Doing",
    description:
      "Turn concepts into tangible craft—made equally for young creators, university learners, and seasoned pros.",
    progressPercent: 100,
    state: "active",
    lessons: [
      { id: "b4-1", title: "Hands-On Practice", completed: true },
      { id: "b4-2", title: "Real Deliverables", completed: true },
      { id: "b4-3", title: "Modern Tooling", completed: true },
      { id: "b4-4", title: "Practical Judgment", completed: true },
    ],
  },
  {
    id: "brand-rhythm",
    title: "Learn at Your Rhythm",
    duration: "Any Device",
    description:
      "Ten inspired minutes after class or a deep weekend sprint—pick up effortlessly across laptop, tablet, or phone.",
    progressPercent: 100,
    state: "active",
    lessons: [
      { id: "b5-1", title: "Seamless Sync", completed: true },
      { id: "b5-2", title: "Flexible Pace", completed: true },
      { id: "b5-3", title: "Instant Resume", completed: true },
      { id: "b5-4", title: "Lifelong Library", completed: true },
    ],
  },
  {
    id: "brand-horizons",
    title: "Future-Ready Horizons",
    duration: "Global Studio",
    description:
      "Join a growing generation of curious minds mastering technology, design, and craft inside LMS.Studio.",
    progressPercent: 100,
    state: "active",
    lessons: [
      { id: "b6-1", title: "Verified Mentors", completed: true },
      { id: "b6-2", title: "Shared Curiosity", completed: true },
      { id: "b6-3", title: "Career Elevation", completed: true },
      { id: "b6-4", title: "Endless Discovery", completed: true },
    ],
  },
];
