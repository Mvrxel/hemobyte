// All times are UTC, such as "2026-10-01T18:00:00Z". The airport works in UTC, also for its monthly reports.

interface Service {
  id: string;
  name: string;
  supplier: string | null;
  criticality: "high" | "medium" | "low";
}

interface ServiceEvent {
  number: string;
  serviceId: string;
  title: string;
  /** "maintenance" was planned and announced, "incident" was not planned. */
  kind: "incident" | "maintenance";
  /** "down": nobody could use the service. "degraded": slow or limited, but it could be used. */
  impact: "down" | "degraded";
  startedAt: string;
  /** null while the event is still going on. */
  endedAt: string | null;
  cause: string | null;
}

declare const tools: {
  /** Finds services whose name contains `query`, ignoring case. Without `query`, returns all services. */
  findServices(input: { query?: string }): Promise<{ services: Service[] }>;

  /** Lists all events of one service that were going on at any time between `from` and `to`, earliest first. Start and end are the full times of the event, also where they lie outside this period. */
  listServiceEvents(input: { serviceId: string; from: string; to: string }): Promise<{ events: ServiceEvent[] }>;
};
