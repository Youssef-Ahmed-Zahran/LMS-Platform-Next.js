export interface LandingStatItem {
  id: "students" | "courses" | "rating";
  label: string;
  value: string;
}

export interface LandingInstructor {
  name: string;
  role: string;
  initials: string;
  accentBg: string;
}

export interface LandingTestimonial {
  quote: string;
  author: string;
  role: string;
  initials: string;
  course: string;
}

/**
 * Single source of truth for landing page metrics & social proof.
 * Replace placeholder values below with real database queries when ready.
 */
export const LANDING_STATS_CONFIG = {
  students: {
    id: "students",
    label: "Active Learners",
    value: "12,400+",
  },
  courses: {
    id: "courses",
    label: "Curated Courses",
    value: "38",
  },
  rating: {
    id: "rating",
    label: "Average Rating",
    value: "4.9 / 5.0",
  },
} as const satisfies Record<string, LandingStatItem>;

export const LANDING_STATS_LIST: LandingStatItem[] = [
  LANDING_STATS_CONFIG.students,
  LANDING_STATS_CONFIG.courses,
  LANDING_STATS_CONFIG.rating,
];

export const LANDING_INSTRUCTORS: LandingInstructor[] = [
  {
    name: "Nadia Chen",
    role: "Staff Systems Engineer",
    initials: "NC",
    accentBg: "bg-[#1A3B3E]",
  },
  {
    name: "Marcus Vance",
    role: "Principal Product Designer",
    initials: "MV",
    accentBg: "bg-[#22474A]",
  },
  {
    name: "Sora Takahashi",
    role: "Distributed Data Architect",
    initials: "ST",
    accentBg: "bg-[#1C383B]",
  },
  {
    name: "Elena Rostova",
    role: "Frontend Performance Lead",
    initials: "ER",
    accentBg: "bg-[#244D50]",
  },
];

export const LANDING_TESTIMONIALS: LandingTestimonial[] = [
  {
    quote:
      "The chapter pacing completely changed how I study complex backend architecture. Zero clutter, just deep focus from lesson one to deployment.",
    author: "Daniel K.",
    role: "Senior Software Engineer",
    initials: "DK",
    course: "Distributed Systems Studio",
  },
  {
    quote:
      "Every lesson feels intentional. Having structured notes right beside crisp video playback cut my ramp-up time on production TypeScript in half.",
    author: "Amira H.",
    role: "Frontend Tech Lead",
    initials: "AH",
    course: "Design Engineering Foundations",
  },
  {
    quote:
      "I actually finish courses here. Progress tracking picks up the exact moment I paused, whether I am at my desk or reviewing on the train.",
    author: "Lucas M.",
    role: "Full-Stack Builder",
    initials: "LM",
    course: "Modern Web Architecture",
  },
];
