const SINCE = "2026-05-11"; // Monday
const PARALLEL = 8;

// 1. Find all mails from mail servers since Monday.
const summaries = new Map();
for (const from of ["mailer-daemon@", "postmaster@"]) {
  let page = 1;
  while (page) {
    const result = await tools.listInbox({ from, receivedFrom: SINCE, page });
    for (const mail of result.messages) {
      if (mail.from.address.toLowerCase().startsWith(from)) summaries.set(mail.id, mail);
    }
    page = result.nextPage;
  }
}

// 2. Read them.
const ids = [...summaries.keys()];
const mails = [];
for (let i = 0; i < ids.length; i += PARALLEL) {
  mails.push(...(await Promise.all(ids.slice(i, i + PARALLEL).map((id) => tools.getMessage({ id })))));
}

// Turns a delivery report into one object per recipient, with field names in lower case.
function parseRecipients(text) {
  const blocks = [];
  let block = null;
  let field = null;
  for (const line of text.split(/\r\n|\r|\n/)) {
    if (line.trim() === "") {
      block = null;
      field = null;
    } else if (/^[ \t]/.test(line) && block && field) {
      block[field] += " " + line.trim();
    } else {
      const match = /^\s*([A-Za-z0-9-]+)\s*:\s*(.*)$/.exec(line);
      if (!match) continue;
      if (!block) {
        block = {};
        blocks.push(block);
      }
      field = match[1].toLowerCase();
      block[field] = match[2].trim();
    }
  }
  return blocks.filter((b) => b["final-recipient"]);
}

// Sorts a final failure into "dead" (address does not work), "full" (mailbox full) or
// "unclear" (the mail was refused, but the address may well work).
function classify(status, diagnostic) {
  const codes = [];
  const statusCode = /[45]\.\d{1,3}\.\d{1,3}/.exec(status);
  if (statusCode) codes.push(statusCode[0]);
  const textCode = /(?:^|[^\d.])([45]\.\d{1,3}\.\d{1,3})(?!\.?\d)/.exec(diagnostic);
  if (textCode) codes.push(textCode[1]);
  const code = (pattern) => codes.some((c) => pattern.test(c));

  // Without the addresses, so that a name in them is not mistaken for a reason.
  const text = diagnostic
    .toLowerCase()
    .replace(/<?[^\s<>]+@[^\s<>]+>?/g, " ")
    .replace(/\s+/g, " ");

  if (
    code(/^[45]\.2\.2$/) ||
    /quota|(mailbox|inbox|storage) (is )?(currently |temporarily )?full|is full\b|full (mailbox|inbox)|out of storage|insufficient (system )?storage/.test(text)
  ) {
    return { kind: "full", reason: "mailbox is full" };
  }
  if (
    code(/^5\.(1\.2|4\.4|4\.310)$/) ||
    /(host|domain)( name)? (was )?not found|domain( name)?( \S+)? (does not|doesn't|did not) exist|no such (host|domain)|nxdomain|name or service not known|name service error|non-?existent (host|domain)/.test(text)
  ) {
    return { kind: "dead", reason: "the domain (the part after the @) does not exist any more" };
  }
  if (/null mx|does not accept (e-?)?mail|relay(ing)?( access)? (is )?denied|(unable|not permitted|not allowed) to relay|relay(ing)? not (permitted|allowed)/.test(text)) {
    return { kind: "dead", reason: "the mail server does not accept mail for this domain any more" };
  }
  if (code(/^5\.1\.6$/) || /no longer (works?|employed|with)\b|has left|has moved/.test(text)) {
    return { kind: "dead", reason: "the person has left or the mailbox has moved" };
  }
  if (
    code(/^5\.2\.1$/) ||
    /(account|mailbox|user|address|recipient)[^.]{0,60}(disabled|deactivated|inactive|suspended|closed|not active|discontinued|no longer (active|in use|available|valid))|(disabled|deactivated|inactive|suspended) (account|mailbox|user|recipient)/.test(text)
  ) {
    return { kind: "dead", reason: "the mailbox has been closed or switched off" };
  }
  if (code(/^5\.1\.3$/)) {
    return { kind: "dead", reason: "the address is not written correctly" };
  }
  if (
    code(/^5\.1\.(0|1|10)$/) ||
    (code(/^5\.4\.1$/) && /recipient address rejected/.test(text)) ||
    /user unknown|unknown (user|recipient|address|mailbox|local)|(recipient|address|mailbox) unknown|no such (user|recipient|mailbox|person|address|account)|(user|recipient|mailbox|account|address)( \S+){0,6} (does not|doesn't|did not) exist|(user|recipient|mailbox|account|address) (was )?not found|invalid (recipient|mailbox|user)|mailbox (is )?unavailable|no mailbox|unrouteable|unroutable/.test(text)
  ) {
    return { kind: "dead", reason: "there is no mailbox with this address" };
  }
  if (code(/^[45]\.7\.\d+$/) || /spam|black ?list|block ?list|blocked|reputation|policy|dmarc|\bspf\b|dkim/.test(text)) {
    return { kind: "unclear", reason: "the mail was refused by a spam filter or a rule, the address itself may work" };
  }
  if (code(/^[45]\.(3\.4|2\.3)$/) || /too (large|big)|size limit/.test(text)) {
    return { kind: "unclear", reason: "the mail was too big, the address itself may work" };
  }
  if (/recipient (address )?rejected/.test(text)) {
    return { kind: "dead", reason: "the mail server does not accept this address" };
  }
  if (code(/^[45]\.4\.6$/) || /too many hops|\bloop/.test(text)) {
    return { kind: "dead", reason: "mail to this address goes round in circles and never arrives" };
  }
  if (code(/^[45]\.4\.\d+$/) || /timed out|time-?out|connection refused|unreachable|no route|expired/.test(text)) {
    return { kind: "dead", reason: "the mail server for this address could not be reached and delivery was given up" };
  }
  return { kind: "unclear", reason: "refused without a clear reason" };
}

// 3. Collect the result for each address.
const dead = new Map();
const unclear = new Map();
const full = new Set();
const stillTrying = new Set();
const withoutReport = [];

for (const mail of mails) {
  const recipients = mail.parts
    .filter((part) => part.contentType.toLowerCase().startsWith("message/delivery-status"))
    .flatMap((part) => parseRecipients(part.text));

  if (recipients.length === 0) {
    withoutReport.push({
      from: mail.from.address,
      subject: mail.subject,
      receivedAt: mail.receivedAt,
      text: mail.parts.map((part) => part.text).join("\n").slice(0, 600),
    });
    continue;
  }

  for (const recipient of recipients) {
    const address = recipient["final-recipient"]
      .replace(/^[^;]*;/, "")
      .trim()
      .replace(/^<|>$/g, "")
      .toLowerCase();
    const action = (recipient["action"] ?? "").toLowerCase();
    if (action.startsWith("delayed")) {
      stillTrying.add(address);
      continue;
    }
    if (!action.startsWith("failed")) continue;

    const status = recipient["status"] ?? "";
    const diagnostic = (recipient["diagnostic-code"] ?? "").replace(/^[\w-]+\s*;\s*/, "");
    const { kind, reason } = classify(status, diagnostic);
    const entry = { address, reason, status, serverMessage: diagnostic };
    if (kind === "full") full.add(address);
    else if (kind === "dead") {
      if (!dead.has(address)) dead.set(address, entry);
    } else if (!unclear.has(address)) unclear.set(address, entry);
  }
}

const byAddress = (a, b) => (a.address < b.address ? -1 : a.address > b.address ? 1 : 0);

return {
  mailsRead: mails.length,
  addressesThatNoLongerWork: [...dead.values()].sort(byAddress),
  refusedButAddressMayWork: [...unclear.values()].filter((e) => !dead.has(e.address)).sort(byAddress),
  leftOut: {
    mailboxFull: [...full].filter((a) => !dead.has(a)).sort(),
    stillTrying: [...stillTrying].filter((a) => !dead.has(a) && !full.has(a) && !unclear.has(a)).sort(),
  },
  mailsWithoutDeliveryReport: withoutReport,
};
