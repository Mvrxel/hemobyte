const MILESTONE = "1.8";

const [{ tickets }, { members }] = await Promise.all([
  tools.listTickets({ milestone: MILESTONE, status: "done" }),
  tools.listMembers({}),
]);

const keysWithMergedPullRequest = new Set();
for (let page = 1; page !== null; ) {
  const result = await tools.listPullRequests({ state: "merged", page });
  for (const pullRequest of result.pullRequests) {
    for (const key of pullRequest.ticketKeys) keysWithMergedPullRequest.add(key.trim().toUpperCase());
  }
  page = result.nextPage;
}

const unmerged = tickets.filter((ticket) => !keysWithMergedPullRequest.has(ticket.key.trim().toUpperCase()));
if (unmerged.length === 0) {
  return { doneTickets: tickets.length, doneWithoutMergedPullRequest: 0, messagesSent: [] };
}

const firstName = (member) => member.name.trim().split(/\s+/)[0];
const plain = (text) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const inesCandidates = members.filter((member) => member.active && plain(firstName(member)) === "ines");
const ines = inesCandidates.length === 1 ? inesCandidates[0] : null;

const memberById = new Map(members.map((member) => [member.id, member]));
const recipients = new Map();
const withoutRecipient = [];
const add = (member, ticket, note) => {
  if (!recipients.has(member.id)) recipients.set(member.id, { member, items: [] });
  recipients.get(member.id).items.push({ key: ticket.key, title: ticket.title, note });
};

for (const ticket of unmerged) {
  const assignee = ticket.assigneeId ? memberById.get(ticket.assigneeId) : undefined;
  if (assignee?.active) {
    add(assignee, ticket, null);
    continue;
  }
  // Nobody is assigned, or the assignee can no longer act on a message: Ines gets the ticket.
  let note = "nobody is assigned";
  if (assignee) note = `assigned to ${assignee.name}, whose account is no longer active`;
  else if (ticket.assigneeId) note = "assigned to somebody who is not in the workspace";
  if (ines) add(ines, ticket, note);
  else withoutRecipient.push({ key: ticket.key, title: ticket.title, note });
}

const messagesSent = [];
const messagesFailed = [];
for (const { member, items } of recipients.values()) {
  const one = items.length === 1;
  const list = items.map(({ key, title, note }) => `- ${key}: ${title}${note ? ` (${note})` : ""}`).join("\n");
  const text = `Hi ${firstName(member)}, we want to ship ${MILESTONE} tomorrow. ${
    one ? "This ticket is" : "These tickets are"
  } set to done, but ${one ? "has" : "have"} no merged pull request:

${list}

Could you please sort ${one ? "it" : "them"} out today? Either get the pull request merged (and linked to the ticket), or correct the status of the ticket. Thank you!`;

  const summary = { to: member.name, tickets: items };
  try {
    await tools.sendDirectMessage({ memberId: member.id, text });
    messagesSent.push(summary);
  } catch (error) {
    messagesFailed.push({ ...summary, error: error.message });
  }
}

return {
  doneTickets: tickets.length,
  doneWithoutMergedPullRequest: unmerged.length,
  messagesSent,
  messagesFailed,
  ...(withoutRecipient.length > 0
    ? {
        notSentBecauseInesWasNotFoundUniquely: withoutRecipient,
        activeMembersNamedInes: inesCandidates.map(({ name, role, email }) => ({ name, role, email })),
      }
    : {}),
};
