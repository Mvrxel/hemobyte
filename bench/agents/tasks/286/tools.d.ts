interface TestEnvironment {
  id: string;
  name: string;
  operatingSystem: string;
  cpuCores: number;
  memoryGb: number;
  database: {
    product: "Oracle" | "PostgreSQL" | "SQL Server";
    /** For example "19.21" is an update of Oracle 19. */
    version: string;
  };
  /** Only environments that are "available" can be booked. */
  status: "available" | "maintenance" | "retired";
  comment: string | null;
}

interface Booking {
  id: string;
  environmentId: string;
  /** Calendar day */
  firstDay: string;
  /** Calendar day, included in the booking. Environments are booked for whole days. */
  lastDay: string;
  bookedBy: string;
  purpose: string;
  /** A "cancelled" booking no longer blocks the environment. */
  status: "confirmed" | "cancelled";
}

declare const tools: {
  /** Lists the test environments of the data centre. */
  listEnvironments(input: { status?: TestEnvironment["status"] }): Promise<{ environments: TestEnvironment[] }>;

  /** Lists the bookings that touch the days from `from` to `to`, both included, cancelled ones too. */
  listBookings(input: { from: string; to: string; environmentId?: string }): Promise<{ bookings: Booking[] }>;

  /** Books an environment in your name for the days from `firstDay` to `lastDay`, both included. Fails if the environment is not available or already booked on one of these days. */
  createBooking(input: { environmentId: string; firstDay: string; lastDay: string; purpose: string }): Promise<Booking>;
};
