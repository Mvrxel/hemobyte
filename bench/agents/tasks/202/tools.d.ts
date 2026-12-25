interface Departure {
  employeeId: string;
  fullName: string;
  department: string;
  /** First day of employment, YYYY-MM-DD. */
  hiredOn: string;
  /** Last day of employment, YYYY-MM-DD. */
  lastDay: string;
  /** `group_transfer` is a move to a sister company. `null` if no reason was entered. */
  reason: "resignation" | "retirement" | "contract_ended" | "dismissal" | "mutual_agreement" | "group_transfer" | "deceased" | null;
  /** Whether an exit interview took place. */
  exitInterview: boolean;
}

declare const tools: {
  /** Lists everyone whose last day of employment is in the given period, both days included (YYYY-MM-DD), sorted by last day. Returns all of them at once. */
  listDepartures(input: { from: string; to: string }): Promise<{ departures: Departure[] }>;
};
