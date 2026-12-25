const [issues, tickets] = await Promise.all([
  tools.listIssues({ milestone: "2.4" }),
  tools.listTickets({}),
]);

// "Fixed or new": bugs and features that were really done, not chores or issues closed without a change.
const released = new Map(
  issues
    .filter((issue) => issue.resolution === "done" && (issue.type === "bug" || issue.type === "feature"))
    .map((issue) => [issue.key, issue]),
);

const people = new Map();
for (const ticket of tickets) {
  const issue = ticket.issueKey === null ? undefined : released.get(ticket.issueKey);
  if (!issue) continue;

  let person = people.get(ticket.requesterEmail);
  if (!person) {
    person = { name: null, email: ticket.requesterEmail, issues: new Map() };
    people.set(ticket.requesterEmail, person);
  }
  // Tickets come oldest first, so the most recent name given wins.
  if (ticket.requesterName) person.name = ticket.requesterName;
  person.issues.set(issue.key, {
    key: issue.key,
    title: issue.title,
    kind: issue.type === "bug" ? "fixed" : "new",
  });
}

// Someone may have given a name only in a message about something else.
for (const ticket of tickets) {
  const person = people.get(ticket.requesterEmail);
  if (person && !person.name && ticket.requesterName) person.name = ticket.requesterName;
}

return {
  people: [...people.values()].map((person) => ({
    name: person.name,
    email: person.email,
    about: [...person.issues.values()],
  })),
  fixedOrNewIn24: released.size,
  ticketsNotLinkedToAnyIssue: tickets.filter((ticket) => ticket.issueKey === null).length,
};
