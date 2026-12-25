interface Department {
  id: string;
  name: string;
  costCentre: string;
  headName: string | null;
}

interface Contract {
  id: string;
  employeeId: string;
  employeeName: string;
  jobTitle: string;
  type: "permanent" | "fixed_term" | "apprentice";
  /** Gross salary in euros per year for a full-time position, also for people who work part-time. */
  fullTimeSalary: number;
  /** Working time in percent of a full-time position, 100 is full-time. The person is paid this share of `fullTimeSalary`. */
  workingTimePercent: number;
  startedOn: string;
  /** Day on which the person handed in their notice, `null` if they have not. */
  noticeGivenOn: string | null;
  /** Last day of the contract, `null` if it is open-ended. */
  endsOn: string | null;
}

declare const tools: {
  /** Lists all departments. */
  listDepartments(input: {}): Promise<{ departments: Department[] }>;

  /** Lists all contracts in a department that are running today, one per person. */
  listContracts(input: { departmentId: string }): Promise<{ contracts: Contract[] }>;
};
