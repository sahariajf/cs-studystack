/** GET /api/stats: the public numbers on the home page. */
export interface PublicStats {
  /** Approved resources only. */
  resources: number;
  categories: number;
  /** Registered users. */
  students: number;
  reviews: number;
}
