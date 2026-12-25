const event = await tools.getEventRegistrations({ eventNumber: "E-1174" });

const normalize = (email) => email.trim().toLowerCase();
const attended = event.registrations.filter((r) => r.checkedInAt !== null);

const emails = [...new Set(attended.map((r) => normalize(r.email)))].filter(Boolean);
const batches = [];
for (let i = 0; i < emails.length; i += 50) batches.push(emails.slice(i, i + 50));
const results = await Promise.all(batches.map((batch) => tools.findContactsByEmail({ emails: batch })));

const known = new Set(
  results.flatMap((r) => r.contacts).flatMap((c) => [c.email, ...c.otherEmails].map(normalize))
);

// Someone who registered twice should be listed only once.
const missing = new Map();
for (const r of attended) {
  const email = normalize(r.email);
  if (known.has(email)) continue;
  const name = `${r.firstName.trim()} ${r.lastName.trim()}`;
  const key = `${email}|${name.toLowerCase()}`;
  const organization = r.organization?.trim() || null;
  const existing = missing.get(key);
  if (!existing) missing.set(key, { name, organization, email });
  else existing.organization ??= organization;
}

const compare = (a, b) => a.localeCompare(b, "en", { sensitivity: "base" });
const guests = [...missing.values()].sort((a, b) => {
  // Guests without an organization go to the end.
  if (!a.organization !== !b.organization) return a.organization ? -1 : 1;
  return compare(a.organization ?? "", b.organization ?? "") || compare(a.name, b.name);
});

return {
  event: { number: event.eventNumber, title: event.title, date: event.date },
  checkedInRegistrations: attended.length,
  notInDatabaseCount: guests.length,
  notInDatabase: guests,
};
