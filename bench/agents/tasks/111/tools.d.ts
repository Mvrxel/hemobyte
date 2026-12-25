interface Requirement {
  /** Stays the same in all versions of a specification, e.g. "R-014". Ids of dropped requirements are not used again. */
  id: string;
  section: string;
  text: string;
  priority: "must" | "should" | "could";
}

interface SpecificationVersion {
  specId: string;
  title: string;
  version: number;
  status: "draft" | "in_review" | "accepted";
  issuedBy: string;
  /** UTC, e.g. "2026-02-11T09:12:00Z". */
  issuedAt: string;
  requirements: Requirement[];
}

declare const tools: {
  /** Returns one version of a specification with all its requirements. Without `version` it returns the latest one. */
  getSpecification(input: { specId: string; version?: number }): Promise<SpecificationVersion>;

  /** Lists the comments that reviewers have left on a specification, oldest first. */
  listReviewComments(input: { specId: string; version?: number }): Promise<{
    comments: { id: string; version: number; requirementId: string | null; author: string; text: string; createdAt: string; resolved: boolean }[];
  }>;
};
