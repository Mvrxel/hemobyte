interface PartyEvent {
  id: string;
  title: string;
  /** Start and end in local time with the UTC offset, for example "2026-06-13T14:00:00+01:00". */
  startsAt: string;
  endsAt: string;
  venue: string | null;
  /** "draft" means that no invitations have gone out yet. */
  status: "draft" | "sent" | "cancelled";
}

type DietaryNeed =
  | "nut allergy"
  | "milk allergy"
  | "egg allergy"
  | "gluten-free"
  | "vegetarian"
  | "vegan"
  | "halal"
  | "other";

interface Guest {
  id: string;
  eventId: string;
  childName: string;
  /** Email address of the parent who got the invitation, in lower case. */
  parentEmail: string;
  /** null if the parent has not answered yet. */
  reply: "yes" | "no" | "maybe" | null;
  /** What the parent ticked under "Allergies and diet". Empty if nothing was ticked. "other" is explained in the comment. */
  dietaryNeeds: DietaryNeed[];
  /** Free text from the parent. */
  comment: string | null;
  repliedAt: string | null;
}

interface Contact {
  id: string;
  name: string;
  /** In lower case. */
  emails: string[];
  phones: { label: "mobile" | "home" | "work"; number: string }[];
  address: string | null;
  note: string | null;
}

declare const tools: {
  /** Lists the events that you host in the invitation app, oldest first. `from` and `to` are dates (YYYY-MM-DD), both inclusive. */
  listEvents(input: { from?: string; to?: string }): Promise<{ events: PartyEvent[] }>;

  /** Returns everyone who was invited to an event, with the answers so far. There is one entry per child. */
  listGuests(input: { eventId: string }): Promise<{ guests: Guest[] }>;

  /** Lists the contacts in your address book by name, 20 per page. `query` finds text in names, email addresses and phone numbers. Pages start at 1. */
  listContacts(input: { query?: string; page?: number }): Promise<{ contacts: Contact[]; total: number; nextPage: number | null }>;
};
