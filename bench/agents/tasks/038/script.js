const DAY_MS = 24 * 60 * 60 * 1000;
const pounds = (pence) => Math.round(pence) / 100;

async function listNovemberEvents() {
  const all = [];
  let pageToken = null;
  do {
    const input = { from: "2026-11-01", to: "2026-11-30" };
    if (pageToken) input.pageToken = pageToken;
    const result = await tools.listEvents(input);
    all.push(...result.events);
    pageToken = result.nextPageToken;
  } while (pageToken);
  return all;
}

const [events, { clients }] = await Promise.all([listNovemberEvents(), tools.listClients({})]);

const clientByEmail = new Map();
for (const client of clients) {
  for (const email of client.contactEmails) clientByEmail.set(email.trim().toLowerCase(), client);
}

const billing = new Map();
const lateCancellations = [];
const freeCancellations = [];
const declinedByClientButCounted = [];
const sharedMeetings = [];
const meetingsWithoutKnownClient = [];

for (const event of events) {
  if (event.attendees.length === 0) continue;

  const guests = event.attendees.map((attendee) => ({
    ...attendee,
    client: clientByEmail.get(attendee.email.trim().toLowerCase()) ?? null,
  }));
  const eventClients = [...new Set(guests.map((guest) => guest.client).filter(Boolean))];
  const info = { title: event.title, start: event.start };

  if (eventClients.length === 0) {
    if (event.status === "confirmed") {
      meetingsWithoutKnownClient.push({ ...info, attendees: guests.map((guest) => guest.email) });
    }
    continue;
  }

  const plannedMinutes = (Date.parse(event.end) - Date.parse(event.start)) / 60000;
  let minutes = plannedMinutes;
  if (event.status === "cancelled") {
    const names = eventClients.map((client) => client.name);
    const late =
      event.cancelledBy === "guest" &&
      event.cancelledAt !== null &&
      Date.parse(event.start) - Date.parse(event.cancelledAt) < DAY_MS;
    if (!late) {
      freeCancellations.push({ ...info, clients: names, cancelledBy: event.cancelledBy, cancelledAt: event.cancelledAt });
      continue;
    }
    minutes = plannedMinutes / 2;
    lateCancellations.push({
      ...info,
      clients: names,
      cancelledAt: event.cancelledAt,
      plannedMinutes,
      billedMinutes: Math.ceil(minutes / 15) * 15,
      // If there are any, one of them may have cancelled instead of the client.
      otherGuests: guests.filter((guest) => !guest.client).map((guest) => guest.email),
    });
  }

  const quarters = Math.ceil(minutes / 15);
  if (eventClients.length > 1) sharedMeetings.push({ ...info, clients: eventClients.map((client) => client.name) });

  for (const client of eventClients) {
    if (!billing.has(client.id)) billing.set(client.id, { client, meetings: 0, quarters: 0 });
    const row = billing.get(client.id);
    row.meetings += 1;
    row.quarters += quarters;

    const theirGuests = guests.filter((guest) => guest.client === client);
    if (event.status === "confirmed" && theirGuests.every((guest) => guest.response === "declined")) {
      declinedByClientButCounted.push({ ...info, client: client.name, billedHours: quarters / 4 });
    }
  }
}

// Money is added up in whole pence; VAT is rounded once per client, as on an invoice.
const totals = { quarters: 0, net: 0, vat: 0 };
const invoices = [...billing.values()]
  .sort((a, b) => a.client.name.localeCompare(b.client.name))
  .map(({ client, meetings, quarters }) => {
    const net = Math.round((quarters * Math.round(client.hourlyRate * 100)) / 4);
    const vat = Math.round(net / 5);
    totals.quarters += quarters;
    totals.net += net;
    totals.vat += vat;
    return {
      client: client.name,
      meetings,
      hours: quarters / 4,
      hourlyRate: client.hourlyRate,
      net: pounds(net),
      vat: pounds(vat),
      total: pounds(net + vat),
    };
  });

return {
  currency: "GBP",
  invoices,
  grandTotal: {
    hours: totals.quarters / 4,
    net: pounds(totals.net),
    vat: pounds(totals.vat),
    total: pounds(totals.net + totals.vat),
  },
  lateCancellations,
  freeCancellations,
  // Things the user may want to check.
  declinedByClientButCounted,
  meetingsBilledToMoreThanOneClient: sharedMeetings,
  meetingsWithoutKnownClient,
};
