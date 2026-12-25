interface Child {
  id: string;
  name: string;
  birthYear: number;
  /** Allowed screen time per day in minutes, for all apps and devices together. The weekend is Saturday and Sunday. */
  limits: { weekdayMinutes: number; weekendMinutes: number };
  devices: { id: string; name: string }[];
}

interface UsageRow {
  /** Local date, YYYY-MM-DD. */
  date: string;
  deviceId: string;
  appId: string;
  minutes: number;
}

interface App {
  id: string;
  name: string;
  category: "games" | "video" | "social" | "school" | "music" | "other";
  ageRating: string | null;
}

declare const tools: {
  /** Lists the children in your family account with their limits and devices. */
  listChildren(input: {}): Promise<{ children: Child[] }>;

  /** Returns the screen time of one child from `from` to `to`, dates (YYYY-MM-DD) that are both inclusive. There is one row per day, device and app. Apps that were not used on a day have no row. */
  getUsage(input: { childId: string; from: string; to: string }): Promise<{ childId: string; rows: UsageRow[] }>;

  /** Looks up apps by their ids. */
  getApps(input: { appIds: string[] }): Promise<{ apps: App[] }>;
};
