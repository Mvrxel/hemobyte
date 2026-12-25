const TODAY = "2026-01-05";
const DUE_BY = "2026-02-28";
const DEFAULT_INTERVAL_MONTHS = 12;

// Adds months to a YYYY-MM-DD date; a day that the target month doesn't have becomes its last day.
function addMonths(date, months) {
  const [year, month, day] = date.split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, month - 1 + months + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 + months, Math.min(day, lastDay))).toISOString().slice(0, 10);
}

async function listAllClients() {
  const all = [];
  let page = 1;
  while (page !== null) {
    const result = await tools.listClients({ page });
    all.push(...result.clients);
    page = result.nextPage;
  }
  return all;
}

const [clients, { appointments }] = await Promise.all([listAllClients(), tools.listAppointments({})]);

const lastTuning = new Map();
const booked = new Map();
for (const appointment of appointments) {
  const { clientId, date, kind, status } = appointment;
  if (kind === "tuning" && status === "completed") {
    if (!lastTuning.has(clientId) || date > lastTuning.get(clientId)) lastTuning.set(clientId, date);
  } else if (status === "scheduled" && date >= TODAY) {
    if (!booked.has(clientId)) booked.set(clientId, []);
    booked.get(clientId).push({ date, kind });
  }
}

const toRing = [];
const dueWithOnlyOtherVisitBooked = [];
const noTuningOnRecord = [];

for (const client of clients) {
  const visits = booked.get(client.id) ?? [];
  if (visits.some((visit) => visit.kind === "tuning")) continue;

  const entry = { name: client.name, phone: client.phone };
  if (!client.phone) entry.email = client.email;

  const last = lastTuning.get(client.id);
  if (!last) {
    noTuningOnRecord.push({ ...entry, booked: visits });
    continue;
  }

  const dueDate = addMonths(last, client.tuningIntervalMonths ?? DEFAULT_INTERVAL_MONTHS);
  if (dueDate > DUE_BY) continue;

  Object.assign(entry, {
    dueDate,
    overdue: dueDate < TODAY,
    lastTuning: last,
    intervalMonths: client.tuningIntervalMonths ?? `${DEFAULT_INTERVAL_MONTHS} (none agreed)`,
  });
  if (visits.length > 0) dueWithOnlyOtherVisitBooked.push({ ...entry, booked: visits });
  else toRing.push(entry);
}

const byDueDate = (a, b) => a.dueDate.localeCompare(b.dueDate) || a.name.localeCompare(b.name);

return {
  toRing: toRing.sort(byDueDate),
  // Due too, and no tuning booked, but a repair or an appraisal is.
  dueWithOnlyOtherVisitBooked: dueWithOnlyOtherVisitBooked.sort(byDueDate),
  // No completed tuning, so there is no date to count from.
  noTuningOnRecord,
};
