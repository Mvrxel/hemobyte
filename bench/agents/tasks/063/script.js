const { mails: found } = await tools.searchMail({
  subject: "Website enquiry",
  since: "2026-02-16", // Monday
  limit: 1000,
});
// The search matches any part of the subject, so leave out replies and forwards.
const summaries = found.filter((m) => m.subject.trim().toLowerCase() === "website enquiry");
const mails = await Promise.all(summaries.map((m) => tools.getMail({ id: m.id })));
mails.sort((a, b) => Date.parse(b.receivedAt) - Date.parse(a.receivedAt));

function readFields(body) {
  const fields = {};
  for (const line of body.split(/\r?\n/)) {
    const match = line.match(/^\s*(Name|Email|Phone|Event date|Guests|Message)\s*:\s*(.*)$/i);
    if (!match) continue;
    const label = match[1].toLowerCase();
    // The first one counts, a later one is part of the message.
    if (!(label in fields)) fields[label] = match[2].trim();
  }
  return fields;
}

// Writes one British number like +44 7700 900123. Anything else stays as it was typed.
function formatNumber(typed) {
  let digits = typed
    .replace(/\(\s*0\s*\)/, "")
    .replace(/[^\d+]/g, "")
    .replace(/^00/, "+");
  if (digits.startsWith("+44")) digits = digits.slice(3);
  else if (digits.startsWith("+")) return typed.replace(/^00/, "+");
  else if (digits.startsWith("44") && digits.length >= 12) digits = digits.slice(2);
  digits = digits.replace(/^0/, "");
  if (digits.length < 9 || digits.length > 10) return typed;

  if (digits.startsWith("2")) return `+44 ${digits.slice(0, 2)} ${digits.slice(2, 6)} ${digits.slice(6)}`;
  if (/^(11|1\d1|3|8|9)/.test(digits)) return `+44 ${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  return `+44 ${digits.slice(0, 4)} ${digits.slice(4)}`;
}
const formatPhone = (text) => text.replace(/\+?[\d(][\d\s().–-]{7,}\d/g, formatNumber);

// Day/month/year to a date, null if it is not a valid one.
function parseEventDate(text) {
  const match = text.match(/\b(\d{1,2})\s*[/.-]\s*(\d{1,2})\s*[/.-]\s*(\d{4}|\d{2})\b/);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = match[3].length === 2 ? 2000 + Number(match[3]) : Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date : null;
}

const enquiries = mails.map((mail) => {
  const fields = readFields(mail.body);
  const typedDate = fields["event date"] ?? "";
  const date = parseEventDate(typedDate);
  return {
    name: fields.name ?? "",
    email: (fields.email ?? "").toLowerCase(),
    phone: formatPhone(fields.phone ?? ""),
    time: date ? date.getTime() : Infinity,
    eventDate: date
      ? date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
      : typedDate,
    guests: fields.guests ?? "",
  };
});

// Newest first, so the first enquiry of each person is the latest one.
const samePerson = (a, b) =>
  (a.email !== "" && a.email === b.email) ||
  (a.name !== "" && a.phone !== "" && a.name.toLowerCase() === b.name.toLowerCase() && a.phone === b.phone);
const latest = [];
for (const enquiry of enquiries) {
  if (!latest.some((kept) => samePerson(kept, enquiry))) latest.push(enquiry);
}

latest.sort((a, b) => (a.time === b.time ? 0 : a.time - b.time));

return {
  mailsReceived: enquiries.length,
  olderDuplicatesLeftOut: enquiries.length - latest.length,
  table: latest.map(({ name, phone, eventDate, guests }) => ({ name, phone, eventDate, guests })),
  unreadableDates: latest.filter((e) => e.time === Infinity).map((e) => ({ name: e.name, typed: e.eventDate })),
};
