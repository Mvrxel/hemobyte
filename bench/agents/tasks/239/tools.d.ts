type Grade = "partner" | "senior_associate" | "associate" | "trainee" | "paralegal";
type Activity = "advice" | "drafting" | "research" | "correspondence" | "hearing" | "travel" | "administration";

interface TimeEntry {
  line: number;
  /** Day of the work, YYYY-MM-DD */
  date: string;
  lawyer: string;
  grade: Grade;
  activity: Activity;
  narrative: string;
  hours: number;
  /** Hourly rate that the firm charged, in GBP */
  rate: number;
  /** `hours` times `rate`, in GBP */
  amount: number;
}

interface Invoice {
  number: string;
  firmId: string;
  firmName: string;
  matterId: string;
  matterName: string;
  issuedOn: string;
  dueOn: string;
  status: "received" | "approved" | "disputed" | "paid";
  timeEntries: TimeEntry[];
  /** Costs that the firm paid for us, such as couriers and rooms, in GBP without VAT */
  expenses: { description: string; amount: number }[];
  /** All time entries and expenses, in GBP without VAT */
  netTotal: number;
  vatPercent: number;
  /** In GBP with VAT */
  grossTotal: number;
}

interface EngagementLetter {
  id: string;
  firmId: string;
  matterId: string;
  matterName: string;
  signedOn: string;
  /** Agreed hourly rates in GBP. The rate that counts is the one that was valid on the day of the work. `validTo` is the last valid day, `null` if open. */
  rates: { grade: Grade; hourlyRate: number; validFrom: string; validTo: string | null }[];
  /** Share of the agreed hourly rate that we pay for the activity `travel`, in percent */
  travelTimePercent: number;
  /** Activities that the firm may not charge at all */
  notChargeable: Activity[];
  /** Highest total of fees for the matter in GBP without VAT, `null` if none was agreed */
  feeCap: number | null;
  paymentTermsDays: number;
}

declare const tools: {
  /** Returns one invoice from an outside law firm with all its lines. Throws an error if the number does not exist. */
  getInvoice(input: { invoiceNumber: string }): Promise<Invoice>;

  /** Lists the engagement letters that we have signed with a law firm, one per matter. */
  listEngagementLetters(input: { firmId: string }): Promise<{ letters: { id: string; matterId: string; matterName: string; signedOn: string }[] }>;

  /** Returns the agreed terms of one engagement letter. */
  getEngagementLetter(input: { id: string }): Promise<EngagementLetter>;
};
