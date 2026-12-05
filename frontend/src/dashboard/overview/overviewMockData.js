/**
 * Frontend-only overview snapshot. A future Laravel repository can return this
 * same shape without changing the dashboard presentation components.
 */
export const overviewMockState = {
  source: "mock",
  status: "ready",
  data: {
    summaries: [
      { id: "publishedBlogs", value: 12 },
      { id: "publishedActivities", value: 8 },
      { id: "openJobs", value: 3 },
      { id: "drafts", value: 5 },
    ],
    publishing: [
      { id: "may", blogPosts: 1, activities: 1 },
      { id: "jun", blogPosts: 2, activities: 1 },
      { id: "jul", blogPosts: 1, activities: 2 },
      { id: "aug", blogPosts: 3, activities: 1 },
      { id: "sep", blogPosts: 2, activities: 2 },
      { id: "oct", blogPosts: 3, activities: 1 },
    ],
    attention: [
      { id: "draftContent", count: 5, path: "home" },
      { id: "jobDeadline", count: 2, path: "jobs" },
      { id: "missingTranslation", count: 4, path: "blog" },
    ],
    recentContent: [
      { id: "learningUpdate", type: "blog", status: "published", date: "2026-10-24", path: "blog" },
      { id: "communityWorkshop", type: "activity", status: "published", date: "2026-10-19", path: "activities" },
      { id: "programmeOfficer", type: "job", status: "open", date: "2026-10-14", path: "jobs" },
      { id: "servicePage", type: "page", status: "draft", date: "2026-10-08", path: "services" },
    ],
  },
};

export function getOverviewSnapshot() {
  return overviewMockState;
}
