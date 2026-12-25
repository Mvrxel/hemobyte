interface InformationRequest {
  /** Such as "FOI-2026-0412" */
  reference: string;
  requester: string;
  subject: string;
  channel: "email" | "web_form" | "letter";
  /** Day the request reached the council, YYYY-MM-DD. Can be a weekend. */
  receivedOn: string;
  /**
   * `open`: we are working on it. `awaiting_clarification`: we asked the requester a question and have no reply yet.
   * `answered` and `withdrawn`: finished.
   */
  status: "open" | "awaiting_clarification" | "answered" | "withdrawn";
  /** Day we asked the requester to clarify the request, YYYY-MM-DD. `null` if we never asked. */
  clarificationAskedOn: string | null;
  /** Day the requester's reply reached us, YYYY-MM-DD. `null` if we never asked or have no reply yet. */
  clarificationReceivedOn: string | null;
  /** YYYY-MM-DD */
  answeredOn: string | null;
  department: string;
  assignedTo: string | null;
}

declare const tools: {
  /** Lists freedom of information requests by reference, newest first, 20 per page. The first page is 1. */
  listRequests(input: { status?: InformationRequest["status"]; page?: number }): Promise<{ requests: InformationRequest[]; nextPage: number | null }>;

  /** Lists the bank holidays of one calendar year in England, with substitute days when a holiday falls on a weekend. `date` is YYYY-MM-DD. */
  listBankHolidays(input: { year: number }): Promise<{ holidays: { date: string; name: string }[] }>;
};
