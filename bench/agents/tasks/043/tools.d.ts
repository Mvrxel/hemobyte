interface HomeService {
  id: string;
  /** Name as shown on the dashboard, such as "Home Assistant". */
  name: string;
  /** "not_responding": it is started but does not answer. "stopped": it was switched off on purpose. */
  status: "running" | "not_responding" | "stopped";
  /** What people at home type in to reach the service, or null if there is nothing to open. */
  address: string | null;
  memoryMb: number;
  /** ISO date and time in UTC, null if the service is stopped. */
  startedAt: string | null;
}

declare const tools: {
  /** Lists everything that is installed on the home server. */
  listServices(input: {}): Promise<{ host: string; services: HomeService[] }>;

  /** Restarts a service, waits until it answers again and returns its new state. Fails with an error if it does not come up within two minutes. */
  restartService(input: { serviceId: string }): Promise<HomeService>;

  /** Posts a text message to one of the chats of the household. */
  postToChat(input: { chat: "Family" | "Parents" | "Grandparents"; text: string }): Promise<{ messageId: string; chat: string; text: string }>;
};
