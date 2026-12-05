/** GET /api/stats: the public numbers on the home page. */
export interface PublicStats {
  /** Approved resources only. */
  resources: number;
  categories: number;
  /** Registered users. */
  students: number;
  reviews: number;
}

/** Admin overview charts. */
export interface WeeklySubmissions {
  /** First day of the 7-day window, e.g. "12 Oct". */
  label: string;
  approved: number;
  pending: number;
  rejected: number;
  /** Flagged or archived after being shared. */
  other: number;
}

export interface StatusCount {
  status: "APPROVED" | "PENDING" | "REJECTED" | "FLAGGED" | "ARCHIVED";
  count: number;
}

export interface CategoryCount {
  name: string;
  slug: string;
  count: number;
}

export interface TopContributor {
  id: string;
  name: string;
  role: "STUDENT" | "TRUSTED_CONTRIBUTOR" | "ADMIN";
  approved: number;
}

export interface AdminCharts {
  weekly: WeeklySubmissions[];
  statuses: StatusCount[];
  categories: CategoryCount[];
  /** Categories that have approved resources but did not fit in the top list. */
  otherCategories: number;
  contributors: TopContributor[];
}
