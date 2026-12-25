// Monday to Sunday of the current week (today is Friday, 3 July 2026).
const FROM = "2026-06-29";
const TO = "2026-07-05";

const stops = await tools.listStops({ from: FROM, to: TO });
const visited = stops.filter((s) => s.status !== "planned");
const planned = stops.length - visited.length;
if (!visited.length) return { emailSent: false, reason: "There are no finished stops this week.", planned };

const EP_NOTE = /(?<![a-z0-9])EP\s*[:=.\-]?\s*(\d+)\s*\/\s*(\d+)/gi;
const EP_WORD = /(?<![a-z])EP(?![a-z])/i;

const customers = new Map();
const withoutNote = [];
const failedWithNote = [];
const severalNotes = [];

for (const s of visited) {
  const notes = [...(s.remark || "").matchAll(EP_NOTE)];
  const info = { date: s.date, driver: s.driver, customer: s.customerName, city: s.city, remark: s.remark };
  if (!notes.length) {
    if (s.status === "delivered") withoutNote.push(info);
    continue;
  }
  if (s.status === "failed") failedWithNote.push(info);
  if (notes.length > 1) severalNotes.push(info);

  if (!customers.has(s.customerId)) {
    customers.set(s.customerId, { name: s.customerName.trim(), city: s.city, delivered: 0, takenBack: 0 });
  }
  const c = customers.get(s.customerId);
  for (const n of notes) {
    c.delivered += Number(n[1]);
    c.takenBack += Number(n[2]);
  }
}

const rows = [...customers.values()].sort((a, b) => a.name.localeCompare(b.name) || a.city.localeCompare(b.city));
const nameCount = new Map();
for (const r of rows) nameCount.set(r.name, (nameCount.get(r.name) || 0) + 1);
for (const r of rows) {
  r.label = nameCount.get(r.name) > 1 ? `${r.name} (${r.city})` : r.name;
  r.owed = r.delivered - r.takenBack;
}
withoutNote.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const formatDay = (day) => {
  const d = new Date(day + "T00:00:00Z");
  return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
};
const owedText = (n) => (n < 0 ? `still owed to us 0 (we owe them ${-n})` : `still owed to us ${n}`);

const total = rows.reduce(
  (t, r) => ({ delivered: t.delivered + r.delivered, takenBack: t.takenBack + r.takenBack }),
  { delivered: 0, takenBack: 0 }
);

const lines = [
  "Hi Marit,",
  "",
  "Here is the pallet exchange (EP) for this week's stops, Monday 29 June to Friday 3 July 2026, added up from the drivers' remarks.",
];
if (planned) {
  lines.push(`${planned} ${planned === 1 ? "stop is" : "stops are"} still to come this week and not included.`);
}
lines.push("", "PALLETS PER CUSTOMER", "");
if (rows.length) {
  for (const r of rows) lines.push(`${r.label}: delivered ${r.delivered}, taken back ${r.takenBack}, ${owedText(r.owed)}`);
  lines.push("", `All customers: delivered ${total.delivered}, taken back ${total.takenBack}, difference ${total.delivered - total.takenBack}`);
} else {
  lines.push("No stop has an EP note this week.");
}
lines.push("", "DELIVERED STOPS WITHOUT AN EP NOTE", "");
if (withoutNote.length) {
  for (const s of withoutNote) {
    // If EP is mentioned but without readable numbers, show what the driver wrote.
    const remark = s.remark && EP_WORD.test(s.remark) ? ` (remark: "${s.remark.replace(/\s+/g, " ").trim()}")` : "";
    lines.push(`${formatDay(s.date)}, driver ${s.driver}: ${s.customer}, ${s.city}${remark}`);
  }
} else {
  lines.push("None, every delivered stop has one.");
}
lines.push("", "Kind regards");

const subject = "Pallet exchange (EP) per customer, 29 June to 3 July 2026";
const body = lines.join("\n");
const sent = await tools.sendEmail({ to: "m.devries@hollander-foodservice.nl", subject, body });

return {
  emailSent: sent.status === "sent",
  messageId: sent.messageId,
  subject,
  body,
  customers: rows.length,
  totals: { ...total, difference: total.delivered - total.takenBack },
  deliveredStopsWithoutNote: withoutNote.length,
  stopsStillPlanned: planned,
  failedStopsWithEpNoteCounted: failedWithNote,
  stopsWithSeveralEpNotesAddedUp: severalNotes,
};
