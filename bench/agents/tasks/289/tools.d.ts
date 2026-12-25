interface Approver {
  employeeId: string;
  name: string;
  title: string;
  email: string;
  costCenter: string;
  /** Highest amount of a single purchase order that this person may approve, in Swedish kronor. null means no limit. */
  maxOrderAmount: number | null;
  /** First day of the authorization. */
  validFrom: string;
  /** Last day of the authorization. null when it has no end. */
  validTo: string | null;
}

interface Absence {
  id: string;
  employeeId: string;
  employeeName: string;
  type: "vacation" | "sick_leave" | "parental_leave" | "training";
  /** First and last day of the absence, both included. Always full days. */
  from: string;
  to: string;
}

declare const tools: {
  /** Lists everybody who has or had the right to approve purchase orders for a cost center, also authorizations that have ended or not started. */
  listApprovers(input: { costCenter: string }): Promise<{ costCenter: string; costCenterName: string; approvers: Approver[] }>;

  /** Lists the absences of all staff that touch the days from `from` to `to`, both included. */
  listAbsences(input: { from: string; to: string }): Promise<{ absences: Absence[] }>;
};
