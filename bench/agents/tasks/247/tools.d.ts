interface Employee {
  id: string;
  name: string;
  phone: string | null;
  contractHours: number;
  active: boolean;
}

interface Shift {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  /** Local time, 24-hour HH:MM. */
  startsAt: string;
  /** Local time on the same day, 24-hour HH:MM. */
  endsAt: string;
  /** `null` for an open shift that nobody has been put on yet. */
  employeeId: string | null;
  area: "shop" | "nursery" | "cafe";
  breakMinutes: number;
  /** Staff see only published shifts. Cancelled shifts stay in the rota for the record. */
  status: "draft" | "published" | "cancelled";
}

interface TimeOff {
  id: string;
  employeeId: string;
  type: "holiday" | "sick" | "other";
  /** First day away, YYYY-MM-DD. */
  firstDay: string;
  /** Last day away, YYYY-MM-DD. */
  lastDay: string;
  /** "requested" is still waiting for an answer. */
  status: "requested" | "approved" | "declined";
}

declare const tools: {
  /** Lists all employees. */
  listEmployees(input: {}): Promise<Employee[]>;

  /** Lists the shifts of all staff between two days (YYYY-MM-DD, both included), in order of day and start. */
  listShifts(input: { from: string; to: string }): Promise<Shift[]>;

  /** Lists the time off that touches the days from `from` to `to` (YYYY-MM-DD, both included), in every status. */
  listTimeOff(input: { from: string; to: string }): Promise<TimeOff[]>;

  /** Adds one shift to the rota. Fails if the employee already has a shift at that time. A published shift is sent to the employee's phone, a draft is not. */
  createShift(input: {
    date: string;
    startsAt: string;
    endsAt: string;
    employeeId: string | null;
    area: Shift["area"];
    breakMinutes: number;
    status: "draft" | "published";
  }): Promise<Shift>;
};
