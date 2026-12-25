const text =
  "Reminder: all payroll changes for December must be in the system by Wednesday, 16 December, 17:00 your time.";
const names = ["Mei Ling Tan", "André Tremblay", "Katarzyna Zielińska", "Rohan Mehta"];

const wordsOf = (name) =>
  name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/ł/g, "l")
    .split(/[^\p{L}]+/u)
    .filter(Boolean);
const sameWords = (a, b) => wordsOf(a).sort().join(" ") === wordsOf(b).sort().join(" ");
const hasAllWords = (displayName, name) => wordsOf(name).every((word) => wordsOf(displayName).includes(word));

const findPerson = async (name) => {
  const parts = name.split(" ");
  // The directory may have the family name first, so also search by the parts of the name.
  const queries = [name, parts.slice(0, -1).join(" "), parts[parts.length - 1]];
  const found = new Map();
  for (const query of queries) {
    for (const person of await tools.findPeople({ name: query })) found.set(person.id, person);
    const people = [...found.values()];
    for (const matches of [
      people.filter((p) => p.displayName.normalize("NFC") === name.normalize("NFC")),
      people.filter((p) => sameWords(p.displayName, name)),
      people.filter((p) => hasAllWords(p.displayName, name)),
    ]) {
      if (matches.length === 1) return { person: matches[0] };
      if (matches.length > 1) return { problem: "Several people with this name", candidates: matches };
    }
  }
  return { problem: "Nobody found with this name", candidates: [...found.values()] };
};

// Difference between local time and UTC in a time zone at a given moment, in milliseconds.
const offsetAt = (ms, timeZone) => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(new Date(ms));
  const get = (type) => Number(parts.find((p) => p.type === type).value);
  return Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second")) - ms;
};

const mondayAtNine = (timeZone) => {
  const local = Date.UTC(2026, 11, 14, 9, 0, 0);
  const guess = local - offsetAt(local, timeZone);
  return new Date(local - offsetAt(guess, timeZone));
};

const formatIn = (date, timeZone) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hourCycle: "h23",
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);

const [me, ...lookups] = await Promise.all([tools.getMyProfile({}), ...names.map(findPerson)]);

const scheduled = [];
const notScheduled = [];
for (let i = 0; i < names.length; i++) {
  const { person, problem, candidates } = lookups[i];
  if (!person) {
    notScheduled.push({
      name: names[i],
      problem,
      candidates: candidates.map(({ displayName, email, jobTitle, office, timeZone }) => ({
        displayName,
        email,
        jobTitle,
        office,
        timeZone,
      })),
    });
    continue;
  }
  try {
    const time = mondayAtNine(person.timeZone);
    const result = await tools.scheduleMessage({
      recipientId: person.id,
      text,
      sendAt: time.toISOString().replace(".000Z", "Z"),
    });
    const sendAt = new Date(result.sendAt);
    scheduled.push({
      name: person.displayName,
      jobTitle: person.jobTitle,
      office: person.office,
      timeZone: person.timeZone,
      theirTime: formatIn(sendAt, person.timeZone),
      myTime: formatIn(sendAt, me.timeZone),
      sendAtUtc: result.sendAt,
    });
  } catch (error) {
    notScheduled.push({ name: person.displayName, problem: String(error?.message ?? error) });
  }
}

return { myTimeZone: me.timeZone, text, scheduled, notScheduled };
