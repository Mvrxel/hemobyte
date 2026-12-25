interface Complaint {
  id: string;
  /** Local calendar day on which the complaint arrived. */
  receivedOn: string;
  channel: "phone" | "email" | "app" | "counter";
  category:
    | "punctuality"
    | "driver_behaviour"
    | "overcrowding"
    | "tickets_and_fares"
    | "cleanliness"
    | "accessibility"
    | "passenger_information";
  /** Bus or tram line, or null when the complaint is not about one line. */
  line: string | null;
  status: "open" | "answered" | "closed";
  /** Id of the first complaint when the same person has reported the same thing again, otherwise null. */
  duplicateOf: string | null;
}

declare const tools: {
  /** Exports every complaint that arrived between two dates, both included, oldest first. */
  exportComplaints(input: { from: string; to: string }): Promise<{ complaints: Complaint[] }>;
};
