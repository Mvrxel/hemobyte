interface Caregiver {
  id: string;
  name: string;
  role: "nanny" | "babysitter" | "tutor";
  /** US dollars per hour. */
  hourlyRate: number;
  phone: string | null;
  startedOn: string;
  active: boolean;
}

interface TimeEntry {
  id: string;
  caregiverId: string;
  /** Day of work, YYYY-MM-DD. */
  date: string;
  /** Local time at the family's home, 24-hour HH:MM. */
  clockIn: string;
  /** Local time on the same day, 24-hour HH:MM. `null` while the caregiver is still clocked in. */
  clockOut: string | null;
  /** Minutes between clockIn and clockOut that are not paid. */
  unpaidBreakMinutes: number;
  note: string | null;
}

interface Trip {
  id: string;
  caregiverId: string;
  /** YYYY-MM-DD */
  date: string;
  purpose: string;
  /** Miles for the whole trip, there and back. */
  miles: number;
  /** "own" is the caregiver's own car, "family" is the family's car. */
  car: "own" | "family";
}

interface Payment {
  id: string;
  caregiverId: string;
  /** YYYY-MM-DD */
  date: string;
  type: "wages" | "advance" | "gift";
  /** US dollars. */
  amount: number;
  /** Only for advances: true once the advance has been taken off a later payment. `null` for other payments. */
  settled: boolean | null;
  memo: string | null;
}

declare const tools: {
  /** Lists the people who look after the children, with their hourly rates. */
  listCaregivers(input: {}): Promise<Caregiver[]>;

  /** Lists the clocked hours of one caregiver, oldest first. `from` and `to` are days (YYYY-MM-DD), both included. A day can have more than one entry. */
  listTimeEntries(input: { caregiverId: string; from: string; to: string }): Promise<TimeEntry[]>;

  /** Lists the logged car trips of one caregiver, oldest first. `from` and `to` are days (YYYY-MM-DD), both included. */
  listTrips(input: { caregiverId: string; from: string; to: string }): Promise<Trip[]>;

  /** Lists all payments made to one caregiver, newest first. */
  listPayments(input: { caregiverId: string }): Promise<Payment[]>;
};
