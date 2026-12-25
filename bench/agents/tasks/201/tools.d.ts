interface Project {
  id: string;
  name: string;
  phase: "preparation" | "rollout" | "closed";
  managerId: string;
}

interface Milestone {
  id: string;
  name: string;
  /** "YYYY-MM-DD" */
  dueDate: string;
  /** Id of a team member; null if nobody has taken it yet. */
  ownerId: string | null;
  status: "open" | "reached" | "cancelled";
  reachedOn: string | null;
}

interface Risk {
  id: string;
  title: string;
  /** Worked out from probability and impact by the tool. */
  level: "low" | "medium" | "high";
  /** 1 (unlikely, minor) to 5 (almost certain, severe). */
  probability: number;
  impact: number;
  status: "open" | "closed";
  ownerId: string | null;
  nextReview: string | null;
}

declare const tools: {
  /** Finds projects whose name contains the given text, in upper or lower case. */
  searchProjects(input: { query: string }): Promise<{ projects: Project[] }>;

  /** Lists the milestones of a project in the order in which they were entered. */
  listMilestones(input: { projectId: string }): Promise<{ milestones: Milestone[] }>;

  /** Lists the entries in the risk register of a project. */
  listRisks(input: { projectId: string; status?: Risk["status"] }): Promise<{ risks: Risk[] }>;

  /** Lists the people who work on a project. */
  listTeamMembers(input: { projectId: string }): Promise<{ members: { id: string; name: string; role: string; organisation: string }[] }>;

  /** Posts a message to a chat channel, e.g. "#general". The text is plain text; line breaks are kept. */
  postMessage(input: { channel: string; text: string }): Promise<{ messageId: string; channel: string }>;
};
