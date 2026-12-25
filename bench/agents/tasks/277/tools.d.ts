type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

interface Employee {
  id: string;
  name: string;
  jobTitle: string;
  /** YYYY-MM-DD */
  startedOn: string;
  /** Last day of employment, YYYY-MM-DD. `null` for people who still work here. */
  leftOn: string | null;
  /** The days of the week on which the person normally works. */
  workingDays: Weekday[];
  /** Days of holiday for this calendar year. Bank holidays are extra. Already adjusted for part-time work and for people who started during the year. */
  allowanceDays: number;
  /** Days brought over from last year, on top of the allowance. */
  carriedOverDays: number;
}

interface LeaveRequest {
  id: string;
  employeeId: string;
  type: "holiday" | "sick" | "unpaid";
  /** First day away, YYYY-MM-DD. */
  firstDay: string;
  /** Last day away, YYYY-MM-DD. */
  lastDay: string;
  /** True if only half of the day is taken. Only possible when firstDay and lastDay are the same. */
  halfDay: boolean;
  status: "pending" | "approved" | "declined" | "cancelled";
  requestedOn: string;
}

declare const tools: {
  /** Lists all employees with their holiday allowance for the current calendar year, also people who have left. */
  listEmployees(input: {}): Promise<Employee[]>;

  /** Lists the leave requests of all employees that touch the given calendar year, in order of the first day, 15 per page. A request can begin in the year before or end in the year after. `nextPage` is `null` on the last page. */
  listLeaveRequests(input: { year: number; page?: number }): Promise<{ requests: LeaveRequest[]; nextPage: number | null }>;

  /** Lists the bank holidays in England for one year. The shop is closed on these days. */
  listBankHolidays(input: { year: number }): Promise<{ date: string; name: string }[]>;
};
