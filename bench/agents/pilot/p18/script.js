const LAST_WEEK = { from: "2026-04-20", to: "2026-04-26" };

const { campaigns } = await tools.listCampaigns({ type: "trade_fair" });
const fairs = campaigns.filter(
  (campaign) =>
    /hann?over/i.test(campaign.name) &&
    campaign.startDate <= LAST_WEEK.to &&
    campaign.endDate >= LAST_WEEK.from
);
if (fairs.length === 0) {
  return { problem: "No Hannover Messe campaign found for last week", tradeFairs: campaigns.slice(0, 20) };
}

const contacts = (
  await Promise.all(fairs.map((fair) => tools.listContacts({ campaignId: fair.id })))
).flatMap((result) => result.contacts);

const unique = (values) => [...new Set(values)];

// ---- Email ----
const EMAIL = /[\p{L}\p{N}][\p{L}\p{N}._%+-]*@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.\p{L}{2,}/gu;

// Undoes spellings such as "name (at) firma.de".
const plainAddresses = (text) =>
  text
    .replace(/[ \t]*[(\[][ \t]*(?:at|ät)[ \t]*[)\]][ \t]*/gi, "@")
    .replace(/[ \t]*[(\[][ \t]*(?:dot|punkt)[ \t]*[)\]][ \t]*/gi, ".");

const fold = (text) =>
  text
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[^a-z]/g, "");

// With several addresses in the notes, the one that carries the contact's last name is theirs.
const chooseEmails = (emails, lastName) => {
  const name = fold(lastName);
  const own = name.length > 1 ? emails.filter((email) => fold(email.split("@")[0]).includes(name)) : [];
  return own.length > 0 ? own : emails;
};

// ---- Phone ----
const SEPARATOR = String.raw`[ \t  ./\-‐-―]{1,4}`;
// After a separator, a new area code or mobile prefix starts the next number: "0511 123456 / 0171 2345678".
const NOT_NEXT_NUMBER = String.raw`(?!0049|0[1-9]\d{6,}|0[1-9]\d{1,4}${SEPARATOR}\d)`;
const DIGITS = String.raw`(?:\d|${SEPARATOR}${NOT_NEXT_NUMBER}\d)+`;
const NUMBER_START = String.raw`(?<![\p{L}\d])(?<!\d[.,/\-])`;
const INTERNATIONAL = String.raw`(?:\(?\+ ?49|${NUMBER_START}\(?00 ?49)\)?(?:${SEPARATOR})?(?:\(0\)|\(0?[1-9]\d{1,4}\))?(?:${SEPARATOR})?${DIGITS}`;
const NATIONAL = String.raw`${NUMBER_START}\(?0[1-9]\d{1,4}\)?${DIGITS}`;
const PHONE = new RegExp(`${INTERNATIONAL}|${NATIONAL}`, "gu");

// Dates such as "21.04.2026" or "21.04.", which could otherwise be read as part of a number.
const DATE = /(?<!\d)(?<!\d\.)\d{1,2}\.\s?(?:0?[1-9]|1[0-2])\.(?:\s?20\d{2}(?!\d)|(?!\s?\d))/g;

const normalizePhone = (raw) => {
  let digits = raw.replace(/\(0\)/g, "").replace(/\D/g, "");
  digits = /^\s*\(?\+/.test(raw) ? digits.replace(/^49/, "") : digits.replace(/^0049/, "");
  digits = digits.replace(/^0+/, "");
  return digits.length >= 6 && digits.length <= 13 ? `+49${digits}` : null;
};

const LABEL = /(?:tele)?fax|tel|fon|phone|mobil|handy|\b[ftm](?=\s*:?\s*$)/gi;
const PHONE_AND_FAX = /(?:tel[a-zäöü]*|fon|phone)\.?\s*(?:\/|\+|&|u\.|und)\s*(?:tele)?fax\D*$/i;
const FAX_BEHIND = /^[ \t]*[(\[]?[ \t]*(?:tele)?fax[ \t]*(?:[)\],;\n]|$)/i;

const findPhones = (text) => {
  const phones = [];
  let unclear = false;
  let previousEnd = 0;
  for (const match of text.matchAll(PHONE)) {
    const before = text.slice(previousEnd, match.index);
    previousEnd = match.index + match[0].length;

    const labels = [...before.matchAll(LABEL)].map((label) => label[0].toLowerCase());
    const label = labels[labels.length - 1];
    let isFax = label !== undefined && (label === "f" || label.endsWith("fax")) && !PHONE_AND_FAX.test(before);
    if (label === undefined) {
      const behind = FAX_BEHIND.exec(text.slice(previousEnd));
      if (behind) {
        isFax = true;
        previousEnd += behind[0].length;
      }
    }

    const phone = normalizePhone(match[0]);
    if (isFax || phone === null) continue;
    phones.push(phone);
    // A spaced dash or an unusual length can mean that a digit of the following text was caught.
    if (/\s[-‐-―]\s/.test(match[0]) || phone.length > 14) unclear = true;
  }
  return { phones: unique(phones), unclear };
};

// ---- Table ----
const rows = contacts.map((contact) => {
  const notes = plainAddresses(contact.notes ?? "");

  const emailByKey = new Map();
  for (const email of contact.email?.trim() ? [contact.email.trim()] : notes.match(EMAIL) ?? []) {
    if (!emailByKey.has(email.toLowerCase())) emailByKey.set(email.toLowerCase(), email);
  }
  const allEmails = [...emailByKey.values()];
  const emails = chooseEmails(allEmails, contact.lastName);

  const phoneText = notes.replace(EMAIL, " # ").replace(DATE, " # ");
  const fromField = contact.phone ? normalizePhone(contact.phone) : null;
  const { phones, unclear } = fromField ? { phones: [fromField], unclear: false } : findPhones(phoneText);

  const row = {
    name: `${contact.firstName} ${contact.lastName}`.trim(),
    company: contact.company,
    email: emails.join(", ") || "-",
    phone: phones.join(", ") || "-",
  };

  const needsCheck =
    allEmails.length > 1 ||
    phones.length > 1 ||
    unclear ||
    (allEmails.length === 0 && /@|\bat\b|\.(?:de|com|net|eu|org)\b/i.test(notes)) ||
    (phones.length === 0 && phoneText.replace(/\D/g, "").length >= 6) ||
    (!fromField && /durchwahl|\bDW\b|apparat|\bext\b/i.test(notes));
  return needsCheck ? { ...row, notesToCheck: contact.notes } : row;
});

return {
  campaigns: fairs.map((fair) => `${fair.name} (${fair.startDate} to ${fair.endDate})`),
  contactCount: rows.length,
  hint: "Where notesToCheck is given, the notes hold several or unclear addresses or numbers: compare the row with them.",
  contacts: rows,
};
