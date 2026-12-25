const [{ polls }, { contacts }] = await Promise.all([tools.listMyPolls({}), tools.listContacts({})]);

// Best match first, and the newest of equally good ones, so that a poll from last Easter does not win.
const ranked = polls
  .map((poll) => ({
    poll,
    score:
      (/easter/i.test(poll.question) ? 4 : 0) +
      (/\bbring|\bbrought/i.test(poll.question) ? 2 : 0) +
      (/family/i.test(poll.groupName) ? 2 : 0),
  }))
  .filter(({ score }) => score >= 4)
  .sort((a, b) => b.score - a.score || Date.parse(b.poll.createdAt) - Date.parse(a.poll.createdAt));

const describe = (poll) => ({ question: poll.question, group: poll.groupName, createdAt: poll.createdAt });
if (ranked.length === 0) {
  return { error: "No poll about Easter Sunday found", polls: polls.map(describe) };
}
const poll = ranked[0].poll;

const contactsById = new Map(contacts.map((c) => [c.userId, c]));
function nameOf(userId) {
  const contact = contactsById.get(userId);
  if (!contact) return `unknown person (${userId})`;
  if (contact.isMe) return "You";
  return contact.savedName || contact.profileName;
}

const answered = new Set(poll.options.flatMap((o) => o.voterIds));

return {
  poll: { ...describe(poll), closed: poll.closed },
  whoBringsWhat: poll.options.map((o) => ({ item: o.text, people: o.voterIds.map(nameOf) })),
  notAnsweredYet: poll.eligibleUserIds.filter((id) => !answered.has(id)).map(nameOf),
  otherSimilarPolls: ranked.slice(1).map((r) => describe(r.poll)),
};
