interface Shift {
  id: string;
  employeeId: string;
  employeeName: string;
  area: "bar" | "floor" | "kitchen";
  /** Local time in Galway with offset, for example "2026-06-05T17:00:00+01:00". Late shifts end on the next day. */
  startsAt: string;
  endsAt: string;
  breakMinutes: number;
  /** "cancelled" shifts were taken off the rota and nobody worked them. */
  status: "worked" | "cancelled";
}

declare const tools: {
  /** Returns the rota: all shifts that start on a day from `from` to `to` (YYYY-MM-DD, both included), sorted by start time. */
  listShifts(input: { from: string; to: string; employeeId?: string }): Promise<{ shifts: Shift[] }>;
};
