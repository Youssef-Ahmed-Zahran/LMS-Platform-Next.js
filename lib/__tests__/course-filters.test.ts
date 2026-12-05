import { describe, expect, it } from "vitest";
import { parseCourseFilterParams } from "@/lib/course-filters";

describe("parseCourseFilterParams", () => {
  it("returns default values when params are empty", () => {
    const result = parseCourseFilterParams({});
    expect(result).toEqual({
      q: "",
      category: "all",
      level: "all",
      status: "all",
      progress: "all",
      sort: "newest",
      page: 1,
    });
  });

  it("parses valid query parameters and clamps invalid page numbers", () => {
    const result = parseCourseFilterParams({
      q: "  next.js ",
      category: "web",
      level: "BEGINNER",
      status: "PUBLISHED",
      progress: "in-progress",
      sort: "price-asc",
      page: "-3",
    });

    expect(result.q).toBe("next.js");
    expect(result.category).toBe("web");
    expect(result.level).toBe("BEGINNER");
    expect(result.status).toBe("PUBLISHED");
    expect(result.progress).toBe("in-progress");
    expect(result.sort).toBe("price-asc");
    expect(result.page).toBe(1);
  });

  it("falls back to defaults for unrecognized enum values", () => {
    const result = parseCourseFilterParams({
      status: "INVALID",
      progress: "unknown",
      sort: "random",
      page: "3",
    });

    expect(result.status).toBe("all");
    expect(result.progress).toBe("all");
    expect(result.sort).toBe("newest");
    expect(result.page).toBe(3);
  });
});
