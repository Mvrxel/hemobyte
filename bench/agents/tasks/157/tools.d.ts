/**
 * new: not looked at yet. shortlisted: worth an interview. interviewed: has been here for a talk.
 * hired, rejected, withdrawn (the applicant pulled out): the application is closed.
 */
type Stage = "new" | "shortlisted" | "interviewed" | "hired" | "rejected" | "withdrawn";

interface Job {
  id: string;
  title: string;
  status: "open" | "closed";
  postedOn: string;
  applicantCount: number;
}

/** One application. Somebody who applies twice has two of them, with different ids and the same email address. */
interface Applicant {
  id: string;
  jobId: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  stage: Stage;
  /** YYYY-MM-DD */
  appliedOn: string;
  source: "website" | "walk-in" | "job board" | "referral";
}

declare const tools: {
  /** Lists all jobs of the business, newest first. */
  listJobs(input: {}): Promise<Job[]>;

  /** Lists the applicants for one job in all stages, in order of application, 20 per page. `nextPage` is `null` on the last page. */
  listApplicants(input: { jobId: string; page?: number }): Promise<{ applicants: Applicant[]; total: number; nextPage: number | null }>;

  /**
   * Sends an email to the address of one applicant. `body` is plain text.
   * Fails for an applicant without an email address. When the mail service is busy it fails with "Mail service busy, try again"; nothing has been sent then and the same call can be repeated.
   */
  sendEmail(input: { applicantId: string; subject: string; body: string }): Promise<{ messageId: string; to: string }>;

  /** Moves an applicant to another stage. The applicant is not notified. Returns the changed record. */
  updateApplicant(input: { applicantId: string; stage: Stage }): Promise<Applicant>;
};
