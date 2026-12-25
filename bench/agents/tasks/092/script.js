const SUBJECT = "Flickering display: two questions";
const SINCE = "2026-09-14T00:00:00Z"; // last Monday

async function searchAll(input) {
  const mails = new Map();
  for (let page = 1; page !== null; ) {
    const result = await tools.searchMail({ ...input, page });
    for (const mail of result.mails) mails.set(mail.id, mail);
    page = result.nextPage;
  }
  return [...mails.values()];
}

const sent = await searchAll({ folder: "sent", subject: SUBJECT, after: SINCE });
const originals = sent.filter((mail) => !/^\s*(re|aw|sv|antw|fwd?|wg)\s*:/i.test(mail.subject));
const myAddresses = new Set(sent.map((mail) => mail.from.email.toLowerCase()));
const threadIds = new Set(sent.map((mail) => mail.threadId));
const recipients = new Map();
for (const mail of originals) {
  for (const { name, email } of mail.to) {
    if (!myAddresses.has(email.toLowerCase())) recipients.set(email.toLowerCase(), name);
  }
}

// --- What somebody wrote themselves, without the quoted question (which may contain examples of both numbers) ---

const squash = (text) => text.replace(/\s+/g, " ").trim().toLowerCase();
const myLines = new Set(
  originals
    .flatMap((mail) => mail.text.split(/\r?\n/))
    .map(squash)
    .filter((line) => line.length >= 15)
);

const ATTRIBUTION_START = /^\s*(on|am|op|le|el|il)\b/i;
const isQuoted = (line) => /^\s*>/.test(line);
const isAttribution = (text) =>
  /(\bwrote|\bschrieb|\bschreef|écrit|escribió|scritto)[^:]*:\s*$/i.test(text) &&
  (ATTRIBUTION_START.test(text) || /@|\b20\d\d\b/.test(text));

// Number of lines that a line like "On Monday ... wrote:" takes up from line i on, 0 if there is none.
function attributionLength(lines, i) {
  if (isAttribution(lines[i])) return 1;
  if (!ATTRIBUTION_START.test(lines[i])) return 0;
  for (let length = 2; length <= 3 && i + length <= lines.length; length++) {
    if (isAttribution(lines[i + length - 1])) return 0;
    if (isAttribution(lines.slice(i, i + length).join(" "))) return length;
  }
  return 0;
}

const isSeparator = (line) =>
  /^\s*[-_=*]{5,}\s*$/.test(line) ||
  /^\s*-{3,}[^-]{1,60}-{3,}\s*$/.test(line) ||
  /^\s*-{2,}\s*(original|forwarded|ursprüngliche|weitergeleitete)/i.test(line);

const isHeaderBlock = (lines, i) =>
  /^\s*\*?(from|von|de|van)\s*:/i.test(lines[i]) &&
  lines.slice(i + 1, i + 6).some((line) => /^\s*\*?(sent|date|gesendet|datum|to|an|subject|betreff)\s*:/i.test(line));

function ownText(text) {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const own = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (isQuoted(line)) continue;
    if (isHeaderBlock(lines, i)) break;
    const introLength = attributionLength(lines, i) || (isSeparator(line) ? 1 : 0);
    if (introLength > 0) {
      let next = i + introLength;
      while (next < lines.length && lines[next].trim() === "") next++;
      // With "> " in front of the quoted lines, answers can stand between or below them. Without it, the rest is the quote.
      if (next < lines.length && isQuoted(lines[next])) {
        i = next - 1;
        continue;
      }
      break;
    }
    if (/^\s*sent from my\b/i.test(line) || myLines.has(squash(line))) continue;
    own.push(line);
  }
  return own.join("\n").trim();
}

// --- Finding the two numbers ---

const GAP = "[\\s\\-\\u2010-\\u2015\\u2212_./:]{0,3}";
const SERIAL = new RegExp(
  `(?<![a-z0-9])V\\s?K${GAP}(?:20)?([0-9O]{2})${GAP}([0-9O]{5}|[0-9O]{2}[ .-][0-9O]{3}|[0-9O]{3}[ .-][0-9O]{2})(?![0-9])`,
  "gi"
);
const formatSerial = (year, number) => {
  const digits = (text) => text.replace(/o/gi, "0").replace(/\D/g, "");
  return `VK-${digits(year)}-${digits(number)}`;
};
const unique = (values) => [...new Set(values)];

function findSerials(text) {
  const serials = unique([...text.matchAll(SERIAL)].map((match) => formatSerial(match[1], match[2])));
  if (serials.length > 0) return { serials, withoutPrefix: false };

  // Somebody may have left out the "VK".
  const bare = [];
  for (const line of text.split("\n")) {
    const alone = line.match(/^\W*(\d{2})[\s\-‐-―./]?(\d{5})\W*$/);
    if (alone) {
      bare.push(formatSerial(alone[1], alone[2]));
    } else if (/serial|motor|\bs\/?n\b/i.test(line)) {
      for (const match of line.matchAll(/(?<![\w.+\-])(\d{2})[\s\-‐-―./]?(\d{5})(?!\w)/g)) {
        bare.push(formatSerial(match[1], match[2]));
      }
    }
  }
  return { serials: unique(bare), withoutPrefix: bare.length > 0 };
}

function findFirmware(text) {
  const rest = text.replace(SERIAL, " ");
  const found = [];
  for (const match of rest.matchAll(/(?<!\d)(?<!\d\.)(\d{1,2})\.(\d{1,2})\.(\d{1,3})(?!\.?\d)/g)) {
    const before = rest.slice(Math.max(0, match.index - 60), match.index);
    const named = /firmware|\bfw\b|version|software/i.test(before);
    const looksLikeDate =
      Number(match[1]) >= 1 &&
      Number(match[1]) <= 31 &&
      Number(match[2]) >= 1 &&
      Number(match[2]) <= 12 &&
      /^2[4-7]$/.test(match[3]);
    if (looksLikeDate && !named) continue;
    found.push(match[0]);
  }
  return unique(found);
}

// --- The answers ---

const inbox = await searchAll({ folder: "inbox", after: SINCE });
const automaticReplies = [];
const answers = [];
for (const mail of inbox) {
  const email = mail.from.email.toLowerCase();
  if (myAddresses.has(email)) continue;

  const text = ownText(mail.text);
  const { serials, withoutPrefix } = findSerials(text);
  const firmware = findFirmware(text);
  const belongsToQuestion = mail.subject.toLowerCase().includes(SUBJECT.toLowerCase()) || threadIds.has(mail.threadId);
  // Somebody I asked may have sent the numbers in a new mail with another subject.
  const answersElsewhere =
    recipients.has(email) &&
    (serials.length > 0 || (firmware.length > 0 && /firmware/i.test(`${mail.subject}\n${text}`)));
  if (!belongsToQuestion && !answersElsewhere) continue;

  const automatic =
    /mailer-daemon|postmaster/i.test(email) ||
    /automatic reply|auto-?reply|autoreply|out of (the )?office|undeliver|delivery (status|failure)|returned mail/i.test(
      mail.subject
    );
  if (automatic && serials.length === 0) {
    automaticReplies.push({ from: mail.from.name || email, subject: mail.subject });
    continue;
  }
  answers.push({ mail, email, serials, withoutPrefix, firmware, otherSubject: !belongsToQuestion });
}
answers.sort((a, b) => Date.parse(a.mail.date) - Date.parse(b.mail.date));

const people = [];
const personByEmail = new Map();
const personByName = new Map();
for (const answer of answers) {
  const name = (answer.mail.from.name || recipients.get(answer.email) || answer.email).trim();
  const nameKey = /\s/.test(name) ? squash(name) : answer.email;
  let person = personByEmail.get(answer.email) ?? personByName.get(nameKey);
  if (!person) {
    person = { name, emails: new Set(), answers: [] };
    people.push(person);
  }
  personByEmail.set(answer.email, person);
  personByName.set(nameKey, person);
  person.emails.add(answer.email);
  person.answers.push(answer);
}
people.sort((a, b) => a.name.localeCompare(b.name));

const table = [];
const pleaseCheck = [];
for (const person of people) {
  // Answers are in order of time, so the last one that contains a number counts.
  const serials = person.answers.filter((answer) => answer.serials.length > 0).at(-1)?.serials ?? [];
  const firmware = person.answers.filter((answer) => answer.firmware.length > 0).at(-1)?.firmware ?? [];
  table.push({ name: person.name, serialNumber: serials.join(" / "), firmware: firmware.join(" / ") });

  const reasons = [];
  if (serials.length === 0) reasons.push("no serial number found");
  if (firmware.length === 0) reasons.push("no firmware version found");
  if (serials.length > 1) reasons.push("several serial numbers in one mail");
  if (firmware.length > 1) reasons.push("several version numbers in one mail");
  if (person.answers.some((answer) => answer.withoutPrefix)) reasons.push("serial number was written without VK");
  if (unique(person.answers.flatMap((answer) => answer.serials)).length > serials.length) {
    reasons.push("an earlier mail had another serial number");
  }
  if (unique(person.answers.flatMap((answer) => answer.firmware)).length > firmware.length) {
    reasons.push("an earlier mail had another firmware version");
  }
  if (person.answers.some((answer) => answer.otherSubject)) reasons.push("numbers came in a mail with another subject");
  if (person.emails.size > 1) reasons.push("wrote from several addresses");
  if (recipients.size > 0 && ![...person.emails].some((email) => recipients.has(email))) {
    reasons.push("address is not among the recipients of the question");
  }
  if (reasons.length > 0) {
    pleaseCheck.push({
      name: person.name,
      reasons,
      mails: person.answers.map(({ mail }) => ({
        date: mail.date,
        subject: mail.subject,
        text: mail.text.slice(0, 1500),
        attachments: mail.attachments.map((attachment) => attachment.fileName),
      })),
    });
  }
}

const answeredNames = new Set(people.map((person) => squash(person.name)));
return {
  questionFoundInSentFolder: originals.length > 0,
  table,
  pleaseCheck,
  automaticReplies,
  noAnswerYet: [...recipients]
    .filter(([email, name]) => !personByEmail.has(email) && !answeredNames.has(squash(name || email)))
    .map(([email, name]) => name || email),
};
