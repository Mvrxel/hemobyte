interface Calendar {
  id: string;
  name: string;
  ownerName: string;
  /** True for the personal calendar of the person who is signed in. */
  isMine: boolean;
  /** True for a calendar that several people write into. */
  shared: boolean;
}

interface CalendarEvent {
  id: string;
  title: string;
  allDay: boolean;
  /** Local time in Toronto with its offset, such as "2026-02-12T09:00:00-05:00". For all-day entries only the date. */
  start: string;
  /** Same form as `start`. For all-day entries the last day. */
  end: string;
  location: string | null;
}

interface Visit {
  visitId: string;
  /** Start of the time window, local time in Toronto with its offset. The technician can come at any moment in the window. */
  windowStart: string;
  /** End of the time window; the work is finished by then. */
  windowEnd: string;
}

interface RepairJob {
  jobNumber: string;
  appliance: string;
  reportedFault: string;
  status: "waiting_for_booking" | "booked" | "done" | "cancelled";
  /** Visits that can be booked, in no particular order. Empty once a visit is booked. */
  offeredVisits: Visit[];
  bookedVisit: Visit | null;
  /** Canadian dollars, charged for coming out. */
  callOutFee: number;
}

declare const tools: {
  /** Lists the calendars the signed-in person can see. */
  listCalendars(input: {}): Promise<{ calendars: Calendar[] }>;

  /** Lists the entries of one calendar that touch the days from `from` to `to`, both included, as "YYYY-MM-DD". Earliest first. */
  listEvents(input: { calendarId: string; from: string; to: string }): Promise<{ events: CalendarEvent[] }>;

  /** Gets a repair job from the repair company's customer site. */
  getRepairJob(input: { jobNumber: string }): Promise<RepairJob>;

  /** Books one of the offered visits for a job and returns the updated job. A job can have one booked visit. */
  bookRepairVisit(input: { jobNumber: string; visitId: string; noteForTechnician?: string }): Promise<RepairJob>;
};
