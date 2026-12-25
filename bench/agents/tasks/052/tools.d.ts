interface Job {
  id: string;
  title: string;
  location: string;
  status: "open" | "on_hold" | "closed";
  /** Number of people to be hired. */
  positions: number;
  recruiter: string;
  openedOn: string;
}

type Stage = "applied" | "phone_screen" | "assessment_day" | "offer" | "hired" | "rejected" | "withdrawn";

interface Candidate {
  id: string;
  jobId: string;
  fullName: string;
  email: string;
  phone: string | null;
  stage: Stage;
  /** Result of the phone screen from 1 (poor) to 10 (excellent), in half points. `null` if the candidate was not screened, for example because nobody picked up. */
  phoneScreenScore: number | null;
  screenedBy: string | null;
  appliedOn: string;
  rejectionReason: "requirements_not_met" | "position_filled" | "other" | null;
}

declare const tools: {
  /** Lists all jobs of the company, or only those with the given status. */
  listJobs(input: { status?: Job["status"] }): Promise<{ jobs: Job[] }>;

  /** Lists the candidates for a job, sorted by candidate id, 25 per page. With `stage`, only candidates who are in that stage at the time of the call. Pages start at 1. */
  listCandidates(input: { jobId: string; stage?: Stage; page?: number }): Promise<{ candidates: Candidate[]; total: number; nextPage: number | null }>;

  /** Moves a candidate to another stage. `rejectionReason` is required for the stage `rejected` and not allowed for others. The candidate is not notified; letters go out separately. */
  moveCandidate(input: { candidateId: string; stage: Stage; rejectionReason?: "requirements_not_met" | "position_filled" | "other" }): Promise<Candidate>;
};
