interface CommitteeMember {
  id: string;
  name: string;
  office: string;
  email: string;
  phone: string | null;
  /** First day in office, YYYY-MM-DD. */
  termStart: string;
  /** Last day in office, YYYY-MM-DD, or null if the person is still in office. */
  termEnd: string | null;
}

interface Meeting {
  id: string;
  title: string;
  kind: "committee" | "general" | "working_group";
  /** YYYY-MM-DD */
  date: string;
  startTime: string;
  venue: string;
  status: "planned" | "held" | "cancelled";
}

interface AttendanceEntry {
  /** Null for guests from outside the club. */
  memberId: string | null;
  name: string;
  /** "committee" for people who sat there as members of the committee, "guest" for everyone else. */
  attendedAs: "committee" | "guest";
  /** present = in the room, online = took part by video, apologies = missed it and said so beforehand, absent = missed it without a word. */
  status: "present" | "online" | "apologies" | "absent";
  note: string | null;
}

declare const tools: {
  /** Lists everyone who has been on the committee since 2023, current and former members. */
  listCommitteeMembers(input: {}): Promise<{ members: CommitteeMember[] }>;

  /** Lists the club's meetings of one calendar year, oldest first, of all kinds. */
  listMeetings(input: { year: number }): Promise<{ meetings: Meeting[] }>;

  /** Returns the attendance sheet of a meeting that was held. It has one entry for every committee member in office on that day, and one for every guest. Fails for meetings that were cancelled or have not taken place. */
  getAttendance(input: { meetingId: string }): Promise<{ meetingId: string; recordedBy: string; entries: AttendanceEntry[] }>;
};
