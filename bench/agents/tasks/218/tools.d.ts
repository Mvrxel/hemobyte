interface Lesson {
  id: string;
  studentId: string;
  studentName: string;
  subject: string;
  /** ISO date-time with offset, in the studio's time zone (America/Halifax), for example 2027-02-02T15:30:00-04:00. */
  start: string;
  /** Same format as `start`. */
  end: string;
  place: "studio" | "online";
  /** booked = will take place, completed = has taken place, cancelled = was called off, by the family or by the teacher. */
  status: "booked" | "completed" | "cancelled";
  /** Canadian dollars. */
  price: number;
}

interface Contact {
  id: string;
  name: string;
  relation: "parent" | "grandparent" | "self";
  /** Mobile number as +1XXXXXXXXXX, or null if there is none on file. */
  mobile: string | null;
  homePhone: string | null;
  email: string | null;
}

interface Student {
  id: string;
  name: string;
  since: string;
  /** The person to talk to about this student. Brothers and sisters have the same contact, with the same contact id. Adult students are their own contact. */
  contact: Contact;
}

declare const tools: {
  /** Lists the lessons that start on one of the days from `from` to `to` (YYYY-MM-DD in studio time, both included), earliest first, 10 per page. `page` starts at 1. */
  listLessons(input: { from: string; to: string; page?: number }): Promise<{ lessons: Lesson[]; page: number; pageCount: number }>;

  /** Returns a student with the contact person. */
  getStudent(input: { studentId: string }): Promise<{ student: Student }>;

  /**
   * Cancels a booked lesson. It does not tell the family. Fails if the lesson is not booked any more.
   * At busy times it fails with "Service busy, please try again"; then nothing has changed and the same call can be repeated.
   */
  cancelLesson(input: { lessonId: string; reason: "teacher_ill" | "student_request" | "holiday" | "other" }): Promise<{ lesson: Lesson }>;

  /**
   * Sends a text message of up to 480 characters to a mobile number.
   * At busy times it fails with "Service busy, please try again"; then the message was not sent and the same call can be repeated.
   */
  sendText(input: { to: string; text: string }): Promise<{ messageId: string }>;
};
