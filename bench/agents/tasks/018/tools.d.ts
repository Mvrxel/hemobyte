interface Contract {
  /** Contract number, for example "C-2021-0009". */
  id: string;
  title: string;
  customerName: string;
  /** `terminated` means that one side has given notice, even if the end date is still ahead. */
  status: "draft" | "active" | "terminated" | "expired";
  /** First day of the contract, YYYY-MM-DD. */
  startDate: string;
  /** Last day of the current term, YYYY-MM-DD. `null` for contracts without a fixed end. */
  endDate: string | null;
  /** `automatic`: renews by itself unless one side gives notice. `manual`: both sides must sign an extension. `none`: ends or runs on without renewal. */
  renewal: "automatic" | "manual" | "none";
  /** Length of the next term in months, for contracts that renew automatically. */
  renewalTermMonths: number | null;
  /** Notice period in calendar months before `endDate`. `null` if none was agreed. */
  noticeMonths: number | null;
  /** Net value per year in euros. */
  annualValue: number;
  accountManager: string;
}

declare const tools: {
  /** Lists customer contracts, ordered by contract number, 10 per page. The first page is 1; `nextPage` is `null` on the last page. */
  listContracts(input: { status?: Contract["status"]; page?: number }): Promise<{ contracts: Contract[]; total: number; nextPage: number | null }>;
};
