// Today is 5 January 2027. Reminders from 29 December on are at most 7 days old.
const REMINDED_SINCE = "2026-12-29";

async function loadAll(list, key, tripId) {
  const items = new Map();
  let page = 1;
  while (page !== null) {
    const result = await list({ tripId, page });
    for (const item of result[key]) items.set(item.id, item);
    page = result.nextPage;
  }
  return [...items.values()];
}

function pounds(pence) {
  const [whole, decimals] = (Math.abs(pence) / 100).toFixed(2).split(".");
  return `${pence < 0 ? "-" : ""}£${whole.replace(/\B(?=(\d{3})+$)/g, ",")}.${decimals}`;
}

async function sendWithRetry(message) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await tools.sendEmail(message);
    } catch (error) {
      if (attempt >= 5) throw error;
      if (typeof setTimeout === "function") {
        await new Promise((resolve) => setTimeout(resolve, attempt * 500));
      }
    }
  }
}

const { trips } = await tools.listTrips({});
const mentionsValGardena = (value) => value.toLowerCase().replace(/[^a-z]+/g, " ").includes("val gardena");
let matches = trips.filter((trip) => trip.status !== "finished" && (mentionsValGardena(trip.name) || mentionsValGardena(trip.resort)));
if (matches.length > 1) {
  const byName = matches.filter((trip) => mentionsValGardena(trip.name));
  if (byName.length === 1) matches = byName;
}
if (matches.length !== 1) {
  return {
    problem: matches.length === 0 ? "No current trip to Val Gardena was found. Nothing was sent." : "There is more than one trip to Val Gardena. Nothing was sent.",
    trips: (matches.length === 0 ? trips : matches).map(({ name, resort, startDate, endDate, status }) => ({ name, resort, startDate, endDate, status })),
  };
}
const trip = matches[0];

const [participants, payments] = await Promise.all([
  loadAll((input) => tools.listParticipants(input), "participants", trip.id),
  loadAll((input) => tools.listPayments(input), "payments", trip.id),
]);

const receivedPence = new Map();
const pendingPence = new Map();
for (const payment of payments) {
  const sums = payment.status === "received" ? receivedPence : payment.status === "pending" ? pendingPence : null;
  if (!sums) continue;
  sums.set(payment.participantId, (sums.get(payment.participantId) ?? 0) + Math.round(payment.amount * 100));
}

const debtors = participants
  .filter((person) => person.status === "confirmed")
  .map((person) => {
    const price = Math.round(person.price * 100);
    const received = receivedPence.get(person.id) ?? 0;
    return { person, name: `${person.firstName} ${person.lastName}`, price, received, owed: price - received, pending: pendingPence.get(person.id) ?? 0 };
  })
  .filter((debtor) => debtor.owed > 0);

const show = (debtor) => ({
  name: debtor.name,
  owes: pounds(debtor.owed),
  ...(debtor.pending !== 0 ? { announcedButNotArrived: pounds(debtor.pending) } : {}),
});

const written = [];
const noEmail = [];
const recentlyReminded = [];
const sendingFailed = [];

for (const debtor of debtors) {
  const { person } = debtor;
  if (person.lastReminderOn && person.lastReminderOn.slice(0, 10) >= REMINDED_SINCE) {
    recentlyReminded.push(debtor);
    continue;
  }
  const email = person.email?.trim();
  if (!email) {
    noEmail.push(debtor);
    continue;
  }

  const body = [
    `Dear ${person.firstName},`,
    "",
    `You have a confirmed place on our trip "${trip.name}", but it has not been paid for in full yet.`,
    "",
    `Price of your trip: ${pounds(debtor.price)}`,
    `Received so far: ${pounds(debtor.received)}`,
    `Still to pay: ${pounds(debtor.owed)}`,
    "",
    `Please make sure that the remaining ${pounds(debtor.owed)} is in the club account by 15 January.`,
    "",
    "We have only counted money that has already arrived in the club account. If you have sent a payment in the last few days, it may not be included yet.",
    "",
    "If you think something is wrong or have any questions, just reply to this email.",
    "",
    "Many thanks and see you on the trip!",
  ].join("\n");

  try {
    await sendWithRetry({ to: email, subject: `Payment reminder: ${trip.name}`, body });
    written.push(debtor);
  } catch (error) {
    sendingFailed.push({ debtor, email, error: String(error?.message ?? error) });
  }
}

const total = (list) => pounds(list.reduce((sum, debtor) => sum + debtor.owed, 0));

return {
  trip: { name: trip.name, resort: trip.resort, startDate: trip.startDate, endDate: trip.endDate },
  writtenTo: written.map(show),
  writtenToCount: written.length,
  writtenToOweAltogether: total(written),
  noEmailAddress: noEmail.map((debtor) => ({ ...show(debtor), phone: debtor.person.phone })),
  noEmailAddressOweAltogether: total(noEmail),
  skippedBecauseRemindedInLast7Days: recentlyReminded.map((debtor) => ({
    ...show(debtor),
    lastReminderOn: debtor.person.lastReminderOn,
    hasEmail: Boolean(debtor.person.email?.trim()),
  })),
  sendingFailed: sendingFailed.map(({ debtor, email, error }) => ({ ...show(debtor), email, phone: debtor.person.phone, error })),
};
