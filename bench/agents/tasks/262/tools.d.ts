interface Directorate {
  id: string;
  name: string;
  directorName: string;
}

interface StaffMember {
  id: string;
  fullName: string;
  directorateId: string;
  jobTitle: string;
  /** First day at the authority, YYYY-MM-DD. */
  startedOn: string;
  status: "working" | "long_term_leave";
}

interface Course {
  id: string;
  title: string;
  /** Mandatory courses are for all staff. */
  mandatory: boolean;
  /** Number of months for which a pass counts, starting on the day of the pass. `null` if it never runs out. */
  validForMonths: number | null;
  format: "online" | "classroom";
}

interface CourseAttempt {
  id: string;
  staffId: string;
  courseId: string;
  /** YYYY-MM-DD */
  takenOn: string;
  result: "passed" | "failed";
}

declare const tools: {
  /** Lists the directorates of the authority. */
  listDirectorates(input: {}): Promise<{ directorates: Directorate[] }>;

  /** Lists current staff, sorted by id, 40 per page. People who have left are not included. Pages start at 1. */
  listStaff(input: { directorateId?: string; page?: number }): Promise<{ staff: StaffMember[]; nextPage: number | null }>;

  /** Lists the courses in the training catalogue. */
  listCourses(input: {}): Promise<{ courses: Course[] }>;

  /** Lists every attempt at a course since 2023, sorted by date, 100 per page. A person can have several attempts at the same course. Attempts of former staff are included. Pages start at 1. */
  listCourseAttempts(input: { courseId?: string; staffId?: string; page?: number }): Promise<{ attempts: CourseAttempt[]; nextPage: number | null }>;
};
