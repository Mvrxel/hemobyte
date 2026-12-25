interface PrivacyRequest {
  /** For example "PR-44". */
  id: string;
  customerName: string;
  customerEmail: string;
  /** What the customer wants: a copy of their data, deletion, or a correction. */
  kind: "copy" | "deletion" | "correction";
  /** The day the request reached us, YYYY-MM-DD. */
  receivedOn: string;
  channel: "email" | "web_form" | "letter" | "phone";
  /** "open": still to be answered. "answered": done. "withdrawn": the customer no longer wants it. */
  status: "open" | "answered" | "withdrawn";
  /** Last day for our answer, YYYY-MM-DD. Null if nobody has filled it in. */
  answerBy: string | null;
  answeredOn: string | null;
  note: string | null;
}

interface BankHoliday {
  /** Date, YYYY-MM-DD. */
  date: string;
  name: string;
}

declare const tools: {
  /** Lists data requests from customers, oldest first. Without `status` it returns all of them. */
  listPrivacyRequests(input: { status?: PrivacyRequest["status"] }): Promise<{ requests: PrivacyRequest[] }>;

  /** Lists the bank holidays of one year in England and Wales, where the shop is based. Days given in lieu are included with the date on which they are taken. */
  listBankHolidays(input: { year: number }): Promise<{ holidays: BankHoliday[] }>;

  /** Changes the given fields of one data request and returns the request as it is now. */
  updatePrivacyRequest(input: { id: string; answerBy?: string; status?: PrivacyRequest["status"]; note?: string }): Promise<PrivacyRequest>;
};
