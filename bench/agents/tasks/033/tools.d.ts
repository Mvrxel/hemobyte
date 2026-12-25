interface Client {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  town: string;
  /** Make and type, such as "Yamaha U1 upright". */
  piano: string;
  /** Months between two tunings, as agreed with the client. Null if nothing was agreed. */
  tuningIntervalMonths: number | null;
  /** True for clients who sold the piano or moved away. */
  archived: boolean;
}

interface Appointment {
  id: string;
  clientId: string;
  /** YYYY-MM-DD */
  date: string;
  /** Local time, HH:MM */
  startTime: string;
  kind: "tuning" | "repair" | "appraisal";
  /** `scheduled` is still to come, `completed` was done, `cancelled` and `no_show` did not take place. */
  status: "scheduled" | "completed" | "cancelled" | "no_show";
  /** What the client was charged, in US dollars. Null if nothing was charged. */
  charged: number | null;
}

declare const tools: {
  /** Lists clients by name, 25 per page. Archived clients are left out unless `includeArchived` is true. `nextPage` is null on the last page. */
  listClients(input: { page?: number; includeArchived?: boolean }): Promise<{ clients: Client[]; nextPage: number | null }>;

  /** Lists past and future appointments, oldest first, all in one answer. `from` and `to` are dates (YYYY-MM-DD) and both days are included. */
  listAppointments(input: { clientId?: string; from?: string; to?: string }): Promise<{ appointments: Appointment[] }>;
};
