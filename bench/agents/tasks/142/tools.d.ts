interface Application {
  id: string;
  candidateName: string;
  jobId: string;
  jobTitle: string;
  /** Where the applicant found the job. `null` if it was not recorded. */
  source: "careers_page" | "linkedin" | "indeed" | "employee_referral" | "agency" | "job_fair" | null;
  /** Where the application stands today. `hired` means that the contract has been signed. */
  stage: "new" | "screening" | "interview" | "offer" | "hired" | "rejected" | "withdrawn";
  /** Date and time in UTC. */
  submittedAt: string;
}

declare const tools: {
  /** Lists job applications, oldest first, 100 per page. `submittedFrom` and `submittedTo` are dates (YYYY-MM-DD, UTC), both included. Pages start at 1. */
  listApplications(input: { submittedFrom?: string; submittedTo?: string; jobId?: string; page?: number }): Promise<{ applications: Application[]; total: number; nextPage: number | null }>;
};
