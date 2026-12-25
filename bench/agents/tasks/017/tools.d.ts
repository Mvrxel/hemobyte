interface WorksJob {
  id: string;
  title: string;
  status: "draft" | "confirmed" | "done" | "called_off";
  /** Start and end of the shut-off, UTC (the same as local time in winter). */
  startsAt: string;
  endsAt: string;
  /** Supply zones that have no water while the job runs. */
  zoneIds: string[];
  crewLead: string;
  contractor: string | null;
}

interface SupplyPoint {
  id: string;
  zoneId: string;
  address: string;
  postcode: string;
  type: "household" | "business";
  status: "connected" | "disconnected";
  /** Account that pays for this supply point. Null when the property is empty. One account can have several supply points. */
  accountId: string | null;
}

interface RegisterEntry {
  accountId: string;
  /** The two `medical_` reasons mean that somebody needs water for a treatment or an illness. */
  reason: "medical_equipment" | "medical_condition" | "infant_under_1" | "mobility" | "over_75";
  /** Note by the person who made the entry. */
  detail: string | null;
  registeredOn: string;
  /** "lapsed" entries have ended and give no priority any more. */
  status: "active" | "lapsed";
}

interface Account {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  paperlessBilling: boolean;
}

interface CustomerContact {
  id: string;
  accountId: string;
  channel: "phone" | "email" | "web_form";
  receivedAt: string;
  /** Works job that the customer asked about, or null when it was about something else. */
  jobId: string | null;
  summary: string;
}

declare const tools: {
  /** Returns one works job by its number, such as "W-20418". Throws if there is no such job. */
  getWorksJob(input: { jobId: string }): Promise<WorksJob>;

  /** Lists the supply points of one zone, 50 per page. `nextPage` is null on the last page. */
  listSupplyPoints(input: { zoneId: string; page?: number }): Promise<{ supplyPoints: SupplyPoint[]; nextPage: number | null }>;

  /** Returns the whole priority services register, for all zones, with active and lapsed entries. An account has at most one entry. */
  getPriorityRegister(input: {}): Promise<{ entries: RegisterEntry[] }>;

  /** Returns up to 20 customer accounts by id, in the order of the ids. Throws if there are more than 20 ids or if one is unknown. */
  getAccounts(input: { accountIds: string[] }): Promise<{ accounts: Account[] }>;

  /** Lists messages and calls that we got from customers, newest first. Can be narrowed to one account or one works job. */
  listCustomerContacts(input: { accountId?: string; jobId?: string }): Promise<{ contacts: CustomerContact[] }>;
};
