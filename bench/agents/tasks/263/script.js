const cents = (euros) => Math.round(euros * 100);

const findEvents = async () => {
  for (const text of ["leadership retreat", "retreat", "leadership"]) {
    const { events } = await tools.searchEvents({ text, from: "2026-08-25", to: "2026-09-30" });
    const inSeptember = events.filter((e) => e.endDate >= "2026-09-01");
    if (inSeptember.length) return inSeptember;
  }
  return [];
};

const [invoice, events, { departments }] = await Promise.all([
  tools.getInvoice({ number: "RE-2026-1187" }),
  findEvents(),
  tools.listDepartments({}),
]);

let matching = events;
if (matching.length > 1) {
  const leadership = matching.filter((e) => /leader/i.test(e.title));
  if (leadership.length) matching = leadership;
}
if (matching.length !== 1) {
  return {
    error: matching.length ? "Several events could be the leadership retreat." : "No retreat found in the calendar for September 2026.",
    events: matching,
    invoice: { number: invoice.number, supplier: invoice.supplier, subject: invoice.subject, totalGross: invoice.totalGross },
  };
}
const event = matching[0];

const { participants } = await tools.listParticipants({ eventId: event.id });

const ours = participants.filter((p) => p.role !== "facilitator" && p.employeeId !== null);
const relevant = ours.filter((p) => p.checkedInAt !== null || p.nights > 0);

const ids = [...new Set(relevant.map((p) => p.employeeId))];
const employees = new Map();
for (let i = 0; i < ids.length; i += 20) {
  const result = await tools.getEmployees({ ids: ids.slice(i, i + 20) });
  for (const e of result.employees) employees.set(e.id, e);
}

const departmentById = new Map(departments.map((d) => [d.id, d]));
const groups = new Map();
for (const p of relevant) {
  const { departmentId } = employees.get(p.employeeId);
  if (!groups.has(departmentId)) {
    const d = departmentById.get(departmentId);
    groups.set(departmentId, {
      department: d ? d.name : departmentId,
      costCenter: d ? d.costCenter : null,
      people: 0,
      nights: 0,
    });
  }
  const g = groups.get(departmentId);
  if (p.checkedInAt !== null) g.people += 1;
  g.nights += p.nights;
}
const rows = [...groups.values()];

const totalCents = cents(invoice.totalGross);
const linesCents = invoice.lines.reduce((sum, l) => sum + cents(l.amountGross), 0);
const accommodationCents = invoice.lines
  .filter((l) => l.category === "accommodation")
  .reduce((sum, l) => sum + cents(l.amountGross), 0);
const otherCents = totalCents - accommodationCents;

const totalPeople = rows.reduce((sum, r) => sum + r.people, 0);
const totalNights = rows.reduce((sum, r) => sum + r.nights, 0);
if ((otherCents !== 0 && totalPeople === 0) || (accommodationCents !== 0 && totalNights === 0)) {
  return {
    error: "The amount can't be split: no people or no nights are recorded for our own staff.",
    event,
    totalPeople,
    totalNights,
    accommodation: accommodationCents / 100,
    other: otherCents / 100,
  };
}

// Rounded once per department, on the sum of both parts.
const people = totalPeople || 1;
const nights = totalNights || 1;
for (const r of rows) {
  r.cents = Math.round((accommodationCents * r.nights * people + otherCents * r.people * nights) / (people * nights));
}
rows.sort((a, b) => b.people - a.people || b.nights - a.nights || a.department.localeCompare(b.department));
const leftover = totalCents - rows.reduce((sum, r) => sum + r.cents, 0);
rows[0].cents += leftover;

return {
  invoice: {
    number: invoice.number,
    supplier: invoice.supplier,
    subject: invoice.subject,
    invoiceDate: invoice.invoiceDate,
    dueDate: invoice.dueDate,
    status: invoice.status,
    totalGross: totalCents / 100,
  },
  event: { title: event.title, startDate: event.startDate, endDate: event.endDate, location: event.location },
  splitByNights: accommodationCents / 100,
  splitByPeople: otherCents / 100,
  table: rows.map((r) => ({
    department: r.department,
    costCenter: r.costCenter,
    people: r.people,
    nights: r.nights,
    amount: r.cents / 100,
  })),
  total: {
    people: totalPeople,
    nights: totalNights,
    amount: rows.reduce((sum, r) => sum + r.cents, 0) / 100,
  },
  leftoverCents: leftover,
  leftoverWentTo: leftover ? rows[0].department : null,
  leftOut: {
    facilitators: participants
      .filter((p) => p.role === "facilitator")
      .map((p) => ({ name: p.name, employeeId: p.employeeId, nights: p.nights })),
    otherPeopleFromOutsideWhoCame: participants
      .filter((p) => p.role !== "facilitator" && p.employeeId === null && (p.checkedInAt !== null || p.nights > 0))
      .map((p) => ({ name: p.name, nights: p.nights })),
    didNotCome: ours.filter((p) => p.checkedInAt === null && p.nights === 0).map((p) => p.name),
  },
  checks: {
    linesAddUpToTotal: linesCents === totalCents,
    sumOfLines: linesCents / 100,
    nightsButNoCheckIn: ours.filter((p) => p.checkedInAt === null && p.nights > 0).map((p) => ({ name: p.name, nights: p.nights })),
  },
};
