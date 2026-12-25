interface Poll {
  id: string;
  groupId: string;
  groupName: string;
  question: string;
  /** UTC. */
  createdAt: string;
  /** `true` if a person may choose more than one option. */
  multipleChoice: boolean;
  options: { text: string; voterIds: string[] }[];
  /** Everyone who can vote, that is, all members of the group, the user included. */
  eligibleUserIds: string[];
  closed: boolean;
}

interface Contact {
  userId: string;
  /** The name in the user's address book. `null` if the person is not saved there. */
  savedName: string | null;
  /** The name that the person has chosen for themselves. */
  profileName: string;
  phone: string;
  birthday: string | null;
  isMe: boolean;
}

declare const tools: {
  /** Lists the polls that the user has started in any chat, newest first. */
  listMyPolls(input: {}): Promise<{ polls: Poll[] }>;
  /** Lists the user, all saved contacts and everyone who shares a group with the user. */
  listContacts(input: {}): Promise<{ contacts: Contact[] }>;
};
