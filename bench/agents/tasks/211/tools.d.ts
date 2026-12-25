interface Group {
  id: string;
  name: string;
  leaders: string[];
  room: string | null;
  /** Number of exercises in the course of this group. They are numbered from 1. */
  exerciseCount: number;
}

interface GroupMember {
  id: string;
  firstName: string;
  lastName: string;
  birthYear: number | null;
  joinedOn: string;
  /** "left" means the child no longer comes to this group. */
  status: "active" | "left";
  parentEmail: string | null;
}

interface Submission {
  id: string;
  memberId: string;
  exerciseNumber: number;
  exerciseTitle: string;
  /** Local time of the club, without a time zone, such as "2026-01-10T10:21". */
  submittedAt: string;
  /** Checked automatically right away. An exercise counts as solved once it has passed. Children can hand in the same exercise as often as they like, also after it has passed. */
  result: "passed" | "failed";
}

declare const tools: {
  /** Lists the groups of the coding club. */
  listGroups(input: {}): Promise<{ groups: Group[] }>;
  /** Lists the children of a group, also those who have left. */
  listGroupMembers(input: { groupId: string }): Promise<{ members: GroupMember[] }>;
  /** Lists what the children of a group have handed in, newest first, 50 per page, starting with page 1. */
  listSubmissions(input: { groupId: string; memberId?: string; page?: number }): Promise<{ submissions: Submission[]; nextPage: number | null }>;
};
