// It is already Wednesday, 18 November, 07:40 in Brisbane, so tomorrow is Thursday the 19th
const TOMORROW = "2026-11-19";

const { events } = await tools.listEvents({ from: TOMORROW, to: TOMORROW });
const meetings = events.filter((e) => e.status !== "cancelled" && e.guests.length > 0);

const emails = [...new Set(meetings.flatMap((m) => m.guests.map((g) => g.toLowerCase())))];
const contactByEmail = new Map(
  await Promise.all(
    emails.map(async (email) => [email, (await tools.findContact({ email })).contact])
  )
);

const accountIds = [...new Set([...contactByEmail.values()].filter(Boolean).map((c) => c.accountId))];
const accountById = new Map(
  await Promise.all(
    accountIds.map(async (accountId) => {
      const [{ notes }, { invoices }] = await Promise.all([
        tools.listNotes({ accountId, limit: 1 }),
        tools.listInvoices({ accountId }),
      ]);
      const open = invoices
        .filter((i) => i.status === "sent" || i.status === "partly_paid")
        .map((i) => ({
          number: i.number,
          dueOn: i.dueOn,
          stillOwed: Math.round((i.total - i.paid) * 100) / 100,
        }));
      return [
        accountId,
        {
          lastNote: notes.length > 0 ? { date: notes[0].date, text: notes[0].text } : null,
          stillOwedAud: Math.round(open.reduce((sum, i) => sum + i.stillOwed, 0) * 100) / 100,
          openInvoices: open,
        },
      ];
    })
  )
);

return {
  date: TOMORROW,
  weekday: "Thursday",
  timeZone: "Australia/Brisbane",
  meetings: meetings.map((m) => {
    const guests = m.guests.map((email) => ({ email, contact: contactByEmail.get(email.toLowerCase()) }));
    const known = guests.filter((g) => g.contact).map((g) => g.contact);
    const companies = new Map(known.map((c) => [c.accountId, c.accountName]));
    return {
      title: m.title,
      start: m.start,
      end: m.end,
      location: m.location,
      people: guests.map(({ email, contact }) =>
        contact
          ? { name: contact.name, role: contact.role, company: contact.accountName, phone: contact.phone }
          : { email, isNew: true }
      ),
      // Notes and invoices belong to the company, so they are listed once per company
      companies: [...companies].map(([accountId, name]) => ({ name, ...accountById.get(accountId) })),
    };
  }),
};
