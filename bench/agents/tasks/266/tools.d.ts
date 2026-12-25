interface Stop {
  id: string;
  tourId: string;
  /** Day of the tour, YYYY-MM-DD. */
  date: string;
  driver: string;
  customerId: string;
  customerName: string;
  city: string;
  /** "planned" stops are still to come, "failed" means nothing could be delivered. */
  status: "planned" | "delivered" | "failed";
  /** Free text that the driver types on the handheld at the stop, so spacing and upper or lower case vary. Null if the driver left it empty. */
  remark: string | null;
}

declare const tools: {
  /** Lists the stops of all tours from one day to another, both days included (YYYY-MM-DD), in tour order. */
  listStops(input: { from: string; to: string; customerId?: string }): Promise<Stop[]>;

  /** Sends a plain text email from your own mailbox. */
  sendEmail(input: { to: string; cc?: string; subject: string; body: string }): Promise<{ messageId: string; status: "sent" }>;
};
