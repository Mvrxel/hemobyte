interface Registration {
  id: string;
  firstName: string;
  lastName: string;
  /** As the guest typed it into the form. */
  email: string;
  organization: string | null;
  jobTitle: string | null;
  registeredAt: string;
  status: "registered" | "cancelled";
  /** Time in UTC at which the badge was scanned at the entrance. `null` if the guest did not come. */
  checkedInAt: string | null;
}

interface Contact {
  id: string;
  fullName: string;
  /** Main address, in lower case. */
  email: string;
  /** Further addresses of the same person, in lower case. */
  otherEmails: string[];
  organizationName: string;
  phone: string | null;
  createdAt: string;
}

declare const tools: {
  /** Returns an event and everyone who registered for it, in order of registration. */
  getEventRegistrations(input: { eventNumber: string }): Promise<{ eventNumber: string; title: string; date: string; registrations: Registration[] }>;

  /**
   * Looks up people in the customer database by email address, up to 50 addresses per call.
   * Finds a contact by the main address and by any other address. Upper and lower case do not matter. Addresses that are not in the database are simply missing from the result.
   */
  findContactsByEmail(input: { emails: string[] }): Promise<{ contacts: Contact[] }>;
};
