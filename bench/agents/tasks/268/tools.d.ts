interface VirtualMachine {
  id: string;
  name: string;
  state: "running" | "stopped";
  vCpus: number;
  memoryGb: number;
  region: "frankfurt" | "dublin";
  /** "dr-standby" machines wait for the case that the main site fails. */
  purpose: "production" | "test" | "dr-standby";
  /** Team that pays for the machine, null when nobody is entered. */
  ownerTeam: string | null;
  /** Full price per month in euros, before tax. */
  monthlyCostEur: number;
  createdOn: string;
}

interface CpuDay {
  /** Day in UTC, such as "2026-01-31". */
  date: string;
  /** Average load over all vCPUs on this day, 0 to 100. */
  averagePercent: number;
  /** Highest 5-minute value on this day, 0 to 100. */
  peakPercent: number;
}

declare const tools: {
  /** Lists the virtual machines of the account, sorted by name, 25 per page. Pages start at 1. */
  listVirtualMachines(input: { page?: number }): Promise<{ machines: VirtualMachine[]; nextPage: number | null }>;

  /** Gets the CPU load of one machine per day, oldest first, for the days `from` to `to`, both included. Values are kept for 90 days. Days on which the machine was off are missing. */
  getCpuLoad(input: { machineId: string; from: string; to: string }): Promise<{ machineId: string; days: CpuDay[] }>;
};
