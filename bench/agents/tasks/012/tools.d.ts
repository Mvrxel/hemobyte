interface SourceRow {
  /** Where the visit came from: a site address such as "l.facebook.com", a name such as "google", the name used in a tagged link, or "(direct)" when it is not known. */
  source: string;
  /** Type of traffic, for example "organic", "cpc" (paid ads), "referral", "social", "email" or "(none)". */
  medium: string;
  visits: number;
  /** Different people. One person can be behind several visits. */
  visitors: number;
  /** Share of visits that left after one page, from 0 to 1. */
  bounceRate: number;
  averageSeconds: number;
  /** Visits in which the booking enquiry form was sent. */
  enquiries: number;
}

interface PageRow {
  path: string;
  title: string;
  visits: number;
  averageSeconds: number;
}

declare const tools: {
  /** Traffic sources of the website in one calendar month, one row per combination of source and medium, in alphabetical order. `month` looks like "2026-11". A month without data gives an empty list. */
  getTrafficSources(input: { month: string }): Promise<{ month: string; rows: SourceRow[] }>;
  /** The most visited pages of the website in one calendar month, most visits first. `month` looks like "2026-11". */
  getTopPages(input: { month: string; limit?: number }): Promise<{ month: string; rows: PageRow[] }>;
};
