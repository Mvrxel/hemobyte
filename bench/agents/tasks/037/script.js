const byId = new Map();
let page = 1;
while (page !== null) {
  const result = await tools.listMessages({ folder: "Crew job", page });
  for (const message of result.messages) byId.set(message.id, message);
  page = result.nextPage;
}
const messages = [...byId.values()].sort((a, b) => Date.parse(a.sentAt) - Date.parse(b.sentAt));

// The message without quoted mail, which could contain the numbers of other people.
function ownText(body) {
  const cut = body.search(/^[ \t]*-{2,}[ \t]*original message/im);
  return (cut === -1 ? body : body.slice(0, cut))
    .split(/\r?\n/)
    .filter((line) => !/^\s*>/.test(line))
    .join("\n")
    .trim();
}

// US numbers in any style: (503) 555-0142, 503.555.0142, +1 503 555 0142, 5035550142 ...
function findNumbers(text) {
  const pattern =
    /(^|\D)(?:1[\s.()\[\]\-‐‑–—\/_*·•]{0,5})?([2-9]\d{2})[\s.()\[\]\-‐‑–—\/_*·•]{0,5}([2-9]\d{2})[\s.()\[\]\-‐‑–—\/_*·•]{0,5}(\d{4})(?!\d)/g;
  const found = [];
  let match;
  while ((match = pattern.exec(text)) !== null) {
    const before = text.slice(Math.max(0, match.index - 60), match.index + 1);
    const sameLine = before.slice(before.lastIndexOf("\n") + 1);
    found.push({
      number: `${match[2]}-${match[3]}-${match[4]}`,
      maybeNotTheirs:
        /\b(references?|boss|foreman|supervisor|manager|employer|wife|husband|brother|sister|friend|buddy|fax|old number|your number|call(ed|ing) you)\b/i.test(
          sameLine
        ),
      context: text
        .slice(Math.max(0, match.index - 60), pattern.lastIndex + 40)
        .replace(/\s+/g, " ")
        .trim(),
    });
  }
  return found;
}

// A number that shows up first in a mail the user sent is the user's own, not an applicant's.
const firstSeenIn = new Map();
for (const message of messages) {
  for (const { number } of findNumbers(ownText(message.body))) {
    if (!firstSeenIn.has(number)) firstSeenIn.set(number, message.direction);
  }
}

const nameWords = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-zÀ-ɏ\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 1);
const isFullName = (name) => !/[@\d]/.test(name) && nameWords(name).length >= 2;

const automated = [];
const byEmail = new Map();
for (const message of messages) {
  if (message.direction !== "in") continue;
  const email = message.fromEmail.trim().toLowerCase();
  if (/^(no-?reply|do-?not-?reply|mailer-daemon|postmaster|notifications?)\b/.test(email)) {
    automated.push({ from: message.fromName, email, subject: message.subject });
    continue;
  }
  if (!byEmail.has(email)) byEmail.set(email, { emails: [email], name: "", numbers: [], texts: [], attachments: [] });
  const person = byEmail.get(email);

  const name = (message.fromName ?? "").trim();
  if (name && (!person.name || (isFullName(name) && !isFullName(person.name)))) person.name = name;

  const text = ownText(message.body);
  let numbers = findNumbers(text);
  if (numbers.length === 0) numbers = findNumbers(message.subject ?? "");
  for (const found of numbers) {
    if (firstSeenIn.get(found.number) !== "out") person.numbers.push({ ...found, time: Date.parse(message.sentAt) });
  }
  person.texts.push(text);
  person.attachments.push(...message.attachments);
}

// Their own number before somebody else's, then the one from the latest mail, then the first one in that mail.
function bestNumber(person) {
  let best = null;
  for (const candidate of person.numbers) {
    if (
      !best ||
      (best.maybeNotTheirs && !candidate.maybeNotTheirs) ||
      (best.maybeNotTheirs === candidate.maybeNotTheirs && candidate.time > best.time)
    ) {
      best = candidate;
    }
  }
  return best;
}

// The same person may have written from two addresses.
function isSamePerson(a, b) {
  const wordsA = nameWords(a.name);
  const wordsB = nameWords(b.name);
  const numberA = bestNumber(a);
  const numberB = bestNumber(b);
  if (numberA && numberB) {
    if (numberA.number !== numberB.number) return false;
    return wordsA.some((word) => wordsB.includes(word)) || !isFullName(a.name) || !isFullName(b.name);
  }
  return isFullName(a.name) && isFullName(b.name) && [...wordsA].sort().join(" ") === [...wordsB].sort().join(" ");
}

const people = [];
for (const person of byEmail.values()) {
  const known = people.find((other) => isSamePerson(other, person));
  if (!known) {
    people.push(person);
    continue;
  }
  if (!isFullName(known.name) && (isFullName(person.name) || !known.name)) known.name = person.name;
  known.emails.push(...person.emails);
  known.numbers.push(...person.numbers);
  known.texts.push(...person.texts);
  known.attachments.push(...person.attachments);
}

const withNumber = [];
const withoutNumber = [];
for (const person of people) {
  const entry = { name: person.name || null, email: person.emails.join(", ") };
  if (!isFullName(person.name)) {
    // The mail program gave no proper name; the end of the mail often has it.
    entry.endOfMail = person.texts.map((text) => text.slice(-120));
  }

  const best = bestNumber(person);
  if (!best) {
    // The text is included in case a number is there in a form that the search doesn't know.
    withoutNumber.push({
      ...entry,
      phone: null,
      text: person.texts.map((text) => text.slice(-1500)),
      attachments: person.attachments,
    });
    continue;
  }

  entry.phone = best.number;
  const distinct = new Map(person.numbers.map((found) => [found.number, found.context]));
  if (distinct.size > 1 || best.maybeNotTheirs) {
    entry.checkNumbers = [...distinct].map(([number, context]) => ({ number, context }));
  }
  withNumber.push(entry);
}

return {
  peopleCount: people.length,
  withNumber,
  withoutNumber,
  // Not people, left out of the list.
  automatedMail: automated,
};
