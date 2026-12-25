interface Employee {
  id: string;
  name: string;
  email: string;
  department: "Support" | "Sales" | "Warehouse" | "Finance";
  jobTitle: string;
  /** YYYY-MM-DD */
  startDate: string;
  weeklyHours: number;
}

interface LeaveRequest {
  id: string;
  employeeId: string;
  /** vacation: paid holiday, comes out of the yearly balance. The other types do not touch the balance. */
  type: "vacation" | "sick" | "unpaid" | "parental";
  /** First day of the leave, YYYY-MM-DD. */
  from: string;
  /** Last day of the leave, YYYY-MM-DD. */
  to: string;
  /** Number of days the person would have worked in that time. Can be a half, such as 2.5. */
  workingDays: number;
  /** pending: waiting for a decision. cancelled: taken back by the employee. */
  status: "pending" | "approved" | "declined" | "cancelled";
  /** Note that came with the decision, if any. */
  decisionNote: string | null;
  /** YYYY-MM-DD */
  createdOn: string;
}

/** Holiday balance for the current calendar year, in working days. What is left is entitled + carriedOver - taken - booked. */
interface LeaveBalance {
  employeeId: string;
  year: number;
  /** Days for the full year according to the contract. */
  entitled: number;
  /** Days brought over from last year. */
  carriedOver: number;
  /** Days already taken this year. */
  taken: number;
  /** Approved days that are still to come this year. Pending requests are not included. */
  booked: number;
}

declare const tools: {
  /** Lists the employees of the company, or of one department. */
  listEmployees(input: { department?: Employee["department"] }): Promise<{ employees: Employee[] }>;

  /** Lists the leave requests that were made this year, newest first, 10 per page. All of them are for days in this calendar year. Pages start at 1; `nextPage` is null on the last page. */
  listLeaveRequests(input: {
    status?: LeaveRequest["status"];
    employeeId?: string;
    page?: number;
  }): Promise<{ requests: LeaveRequest[]; nextPage: number | null }>;

  /** Returns the current holiday balance of one employee. */
  getLeaveBalance(input: { employeeId: string }): Promise<LeaveBalance>;

  /** Approves a pending request and tells the employee. Vacation days are added to `booked` right away. The balance is not checked. */
  approveLeaveRequest(input: { requestId: string; note?: string }): Promise<LeaveRequest>;

  /** Declines a pending request and sends the note to the employee. */
  declineLeaveRequest(input: { requestId: string; note: string }): Promise<LeaveRequest>;
};
