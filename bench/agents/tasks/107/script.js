const weekendStart = Date.parse("2026-11-14T00:00:00Z"); // Saturday
const weekendEnd = Date.parse("2026-11-16T00:00:00Z"); // Monday, not included

// ---- Read the mails of the weekend ----

// Asked for with a second to spare on both sides, the exact limits are checked here.
const summaries = new Map();
let pageToken;
do {
  const page = await tools.listMessages({
    inbox: "recall",
    after: "2026-11-13T23:59:59Z",
    before: "2026-11-16T00:00:01Z",
    ...(pageToken ? { pageToken } : {}),
  });
  for (const summary of page.messages) {
    const receivedAt = Date.parse(summary.receivedAt);
    if (receivedAt >= weekendStart && receivedAt < weekendEnd) summaries.set(summary.id, summary);
  }
  pageToken = page.nextPageToken;
} while (pageToken);

const mails = [];
const notRead = [];
const queue = [...summaries.values()].sort((a, b) => Date.parse(a.receivedAt) - Date.parse(b.receivedAt));
for (let i = 0; i < queue.length; i += 8) {
  await Promise.all(
    queue.slice(i, i + 8).map(async (summary) => {
      try {
        mails.push(await tools.getMessage({ id: summary.id }));
      } catch (error) {
        notRead.push({ email: summary.from.email, subject: summary.subject, receivedAt: summary.receivedAt, error: String(error) });
      }
    })
  );
}
mails.sort((a, b) => Date.parse(a.receivedAt) - Date.parse(b.receivedAt));

// ---- Serial numbers ----

// A digit, or a letter O, I or L typed in place of 0 or 1.
const D = "(?:\\d|(?<=[\\doil-])[oil])";
// Whatever people put between the groups.
const S = "[\\s\\-\\u2010-\\u2015\\u2212._/:#]*";
const S1 = "[\\s\\-\\u2010-\\u2015\\u2212._/]+";
const withLetters = new RegExp(
  `(?<![a-z])v${S}k${S}(${D}{3})${S}(${D}{6}|${D}{3}${S1}${D}{3}|${D}{2}${S1}${D}{2}${S1}${D}{2})(?!\\d)`,
  "gi"
);
// Nine digits without "VK". Not in the middle of a longer number such as a phone number.
const withoutLetters = new RegExp(
  `(?<![\\d+]|\\d[\\s\\-./])(\\d{3})${S}(\\d{6}|\\d{3}${S1}\\d{3})(?![\\s\\-./]?\\d)`,
  "g"
);
const toDigits = (text) => text.replace(/o/gi, "0").replace(/[il]/gi, "1").replace(/\D/g, "");

// ---- Postcodes ----

const areas = new Set(
  (
    "AB AL B BA BB BD BF BH BL BN BR BS BT CA CB CF CH CM CO CR CT CV CW DA DD DE DG DH DL DN DT DY E EC EH EN EX FK FY G GL GU GY " +
    "HA HD HG HP HR HS HU HX IG IM IP IV JE KA KT KW KY L LA LD LE LL LN LS LU M ME MK ML N NE NG NN NP NR NW OL OX PA PE PH PL PO PR " +
    "RG RH RM S SA SE SG SK SL SM SN SO SP SR SS ST SW SY TA TD TF TN TQ TR TS TW UB W WA WC WD WF WN WR WS WV YO ZE"
  ).split(" ")
);
// The last two letters of a postcode are never C, I, K, M, O or V, which keeps out times such as "2pm".
const postcodePattern =
  /(?<![A-Za-z0-9])([A-Za-z]{1,2})(\d[A-Za-z\d]?)(?:[^\S\r\n]|[.\-]){0,3}([\dO])([ABD-HJLNP-UW-Zabd-hjlnp-uw-z]{2})(?![A-Za-z0-9])(?!\s+floor)/g;

function findPostcodes(text) {
  const found = [];
  for (const match of text.matchAll(postcodePattern)) {
    const area = match[1].toUpperCase();
    if (!areas.has(area)) continue;
    const district = match[2].toUpperCase().replace("O", "0");
    const postcode = `${area}${district} ${match[3].replace("O", "0")}${match[4].toUpperCase()}`;
    const textBefore = text.slice(Math.max(0, match.index - 40), match.index);
    found.push({ postcode, labelled: /post\s*-?\s*code[^\n]{0,25}\n?\s*$/i.test(textBefore) });
  }
  return found;
}

// ---- Read each mail ----

const parsed = mails.map((mail) => {
  // Our own recall mail, quoted at the end, can contain an example number and our address.
  const ownText = mail.bodyText
    .split(/\r?\n/)
    .filter((line) => !/^\s*>/.test(line))
    .join("\n")
    .trim();
  const text = `${ownText}\n\n${mail.subject}`;
  const serials = [...text.matchAll(withLetters)].map((match) => ({ model: toDigits(match[1]), rest: toDigits(match[2]) }));
  return { mail, ownText, text, serials };
});

// Without "VK", nine digits only count if they start with a model number that we know.
const knownModels = new Set(["204", ...parsed.flatMap(({ serials }) => serials.map((serial) => serial.model))]);

const senders = new Map();
for (const { mail, ownText, text, serials } of parsed) {
  let remaining = text.replace(withLetters, " ; ");
  const typedWithoutVK = [];
  if (serials.length === 0) {
    remaining = remaining.replace(withoutLetters, (whole, model, rest) => {
      if (!knownModels.has(model)) return whole;
      typedWithoutVK.push({ model, rest: toDigits(rest) });
      return " ; ";
    });
  }

  // Several mails of one person belong together, for example if the postcode came in a second mail.
  const email = mail.from.email.trim().toLowerCase();
  if (!senders.has(email)) {
    senders.set(email, { email, name: mail.from.name, serials: new Set(), withoutVK: new Set(), postcodes: [], mails: [] });
  }
  const sender = senders.get(email);
  sender.name = sender.name ?? mail.from.name;
  for (const { model, rest } of serials) sender.serials.add(`VK-${model}-${rest}`);
  for (const { model, rest } of typedWithoutVK) {
    sender.serials.add(`VK-${model}-${rest}`);
    sender.withoutVK.add(`VK-${model}-${rest}`);
  }
  // The newest mail first, in case someone corrects the postcode.
  sender.postcodes.unshift(...findPostcodes(remaining));
  sender.mails.push({
    subject: mail.subject,
    receivedAt: mail.receivedAt,
    attachmentCount: mail.attachmentCount,
    text: ownText.length > 600 ? `${ownText.slice(0, 600)}…` : ownText,
  });
}

// ---- The table ----

const looksAutomatic = (sender) =>
  /^(?:mailer-daemon|postmaster|no-?reply|do-?not-?reply)@/.test(sender.email) ||
  sender.mails.every(({ subject }) =>
    /^\s*(?:automatic reply|auto(?:matic)?[\s-]?(?:reply|response)|out of (?:the )?office|undeliver|delivery (?:status|fail)|mail delivery)/i.test(subject)
  );

const table = [];
const toWriteBackTo = [];
for (const sender of senders.values()) {
  const main = sender.postcodes.find(({ labelled }) => labelled) ?? sender.postcodes[0];
  const postcode = main ? main.postcode : "";
  const otherPostcodes = [...new Set(sender.postcodes.map((entry) => entry.postcode))].filter((other) => other !== postcode);
  const serialNumbers = [...sender.serials];

  // One row per kettle.
  for (const serialNumber of serialNumbers.length > 0 ? serialNumbers : [""]) {
    table.push({
      email: sender.email,
      serialNumber,
      postcode,
      ...(sender.withoutVK.has(serialNumber) ? { typedWithoutVK: true } : {}),
      ...(otherPostcodes.length > 0 ? { otherPostcodes } : {}),
    });
  }

  if (serialNumbers.length === 0 || postcode === "") {
    toWriteBackTo.push({
      email: sender.email,
      name: sender.name,
      missing: [serialNumbers.length === 0 && "serial number", postcode === "" && "postcode"].filter(Boolean),
      looksAutomatic: looksAutomatic(sender),
      // To see whether a number was mistyped or is on an attached photo.
      mails: sender.mails,
    });
  }
}

return {
  mailsReceived: summaries.size,
  senders: senders.size,
  table,
  toWriteBackTo,
  notRead,
};
