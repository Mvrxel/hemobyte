const DAY = "2026-06-13";

const [form, { events }] = await Promise.all([
  tools.getFormResponses({ title: "Beach clean June" }),
  tools.listEvents({ from: DAY, to: DAY }),
]);

const emailKey = (email) => email.trim().toLowerCase();
const nameKey = (name) =>
  (name ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();

// One entry per address. Responses come oldest first, so the latest one wins.
const people = new Map();
for (const response of form.responses) people.set(emailKey(response.email), response);

const beachCleans = events.filter((e) => /beach/i.test(e.title) && /clean/i.test(e.title));

if (beachCleans.length === 0) {
  return {
    problem: `No event on ${DAY} has "beach" and "clean" in its title.`,
    eventsThatDay: events.map((e) => ({ title: e.title, start: e.start, guests: e.guests.length })),
    everyoneOnTheForm: [...people.values()].map((r) => ({ name: r.name.trim(), email: r.email.trim() })),
  };
}

// Normally this is one event. If several match, each gets its own list.
return {
  peopleOnTheForm: people.size,
  invitations: beachCleans.map((event) => {
    const invited = new Set(event.guests.map((g) => emailKey(g.email)));

    const missing = [...people].filter(([key]) => !invited.has(key));

    return {
      event: event.title,
      start: event.start,
      guestCount: event.guests.length,
      missingCount: missing.length,
      missing: missing.map(([key, r]) => {
        // The same name with another address may be the same person, already invited or listed twice.
        const name = nameKey(r.name);
        const otherAddresses = new Set([
          ...event.guests.filter((g) => name && nameKey(g.name) === name).map((g) => emailKey(g.email)),
          ...[...people].filter(([k, p]) => name && k !== key && nameKey(p.name) === name).map(([k]) => k),
        ]);
        return {
          name: r.name.trim(),
          email: r.email.trim(),
          comment: r.comment,
          ...(otherAddresses.size
            ? {
                sameNameWithOtherAddress: [...otherAddresses].map((email) => ({
                  email,
                  alreadyInvited: invited.has(email),
                })),
              }
            : {}),
        };
      }),
    };
  }),
};
