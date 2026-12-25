interface Certificate {
  type: "first_aid" | "lifeguard" | "swim_instructor" | "pool_operator";
  /** Day of the course, YYYY-MM-DD. */
  courseDate: string;
  provider: string;
}

interface StaffMember {
  id: string;
  name: string;
  role: "lifeguard" | "swim_instructor" | "front_desk" | "manager";
  /** False for people who no longer work at the pool. */
  active: boolean;
  phone: string | null;
  firstSeason: number;
  /** All certificates on file, in the order in which they were handed in. Older ones stay on file after a renewal. */
  certificates: Certificate[];
}

declare const tools: {
  /** Lists everybody in the staff file of the pool, past and present, in alphabetical order of the surname. */
  listStaff(input: {}): Promise<StaffMember[]>;
};
