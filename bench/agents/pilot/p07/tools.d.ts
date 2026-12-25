interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  jobTitle: string;
  department: string;
  /** Employee id of the direct manager, who also approves the timesheets. `null` for the head of the company. */
  managerId: string | null;
  status: "active" | "left";
  /** YYYY-MM-DD */
  startDate: string;
  /** YYYY-MM-DD, `null` for people who still work here. */
  endDate: string | null;
}

interface Pay {
  employeeId: string;
  type: "hourly" | "salary";
  /** Gross amount in pounds: per hour for `hourly`, per year for `salary`. */
  amount: number;
  currency: "GBP";
  /** YYYY-MM-DD, the day from which this pay applies. */
  effectiveFrom: string;
}

interface Shift {
  id: string;
  employeeId: string;
  /** YYYY-MM-DD */
  date: string;
  /** Local time, HH:mm. */
  clockIn: string;
  /** Local time, HH:mm. `null` while the person is still at work. */
  clockOut: string | null;
  /** Length of the unpaid break. */
  breakMinutes: number;
  /** Paid hours as a decimal number, with the break already taken off. `null` while the person is still at work. */
  hours: number | null;
  /** `pending` until the manager approves the shift. */
  status: "pending" | "approved";
}

declare const tools: {
  /** Lists the people in the company, also those who left. Give a status to get only those. */
  listEmployees(input: { status?: Employee["status"] }): Promise<Employee[]>;

  /** Returns the current pay of one employee. Fails if the id does not exist. */
  getPay(input: { employeeId: string }): Promise<Pay>;

  /** Lists the shifts from one date to another, both included (YYYY-MM-DD), oldest first. Give an employee id to get only that person's shifts. */
  listShifts(input: { from: string; to: string; employeeId?: string }): Promise<Shift[]>;
};
