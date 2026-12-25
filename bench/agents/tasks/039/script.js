const isNowak = (address) => /nowak/i.test(`${address.name ?? ""} ${address.email}`);
const formatAddress = (address) => (address.name ? `${address.name} <${address.email}>` : address.email);
const formatDate = (time) =>
  new Date(time).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/London",
  });

// Keeps only what the sender wrote: no quoted lines, no "On ... wrote:" line above a quote, no signature.
const ownText = (text) => {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const isQuote = (line) => line.startsWith(">");
  const isQuoteIntro = (index) => {
    if (!/^On\b.*\d.*\bwrote:\s*$/i.test(lines[index])) return false;
    let next = index + 1;
    while (next < lines.length && lines[next].trim() === "") next++;
    return next < lines.length && isQuote(lines[next]);
  };
  const kept = [];
  let inSignature = false;
  lines.forEach((line, index) => {
    if (isQuote(line) || isQuoteIntro(index)) {
      // A signature can stand above the quote, with more new text below or between the quoted lines.
      inSignature = false;
      kept.push("");
    } else if (/^--\s*$/.test(line)) {
      inSignature = true;
    } else if (!inSignature) {
      kept.push(line.trimEnd());
    }
  });
  return kept.join("\n").replace(/\n{3,}/g, "\n\n").trim();
};

const searches = await Promise.all(
  ["nowak barn", "nowak storm", "nowak damage", "nowak roofing"].map((query) => tools.searchThreads({ query }))
);
const summaries = [...new Map(searches.flatMap((s) => s.threads).map((t) => [t.id, t])).values()]
  .filter((t) => t.participants.some(isNowak));

const threads = await Promise.all(
  summaries.map(async (summary) => {
    const thread = await tools.getThread({ threadId: summary.id });
    const mails = thread.messages.map((m) => ({ ...m, own: ownText(m.text) }));
    // Mails in the thread that Nowak Roofing neither sent nor received are not part of the conversation with them.
    const withNowak = mails.filter((m) => [m.from, ...m.to, ...m.cc].some(isNowak));
    const content = [thread.subject, ...withNowak.flatMap((m) => [m.subject, m.own])].join("\n");
    return {
      id: thread.id,
      subject: thread.subject,
      firstMessageAt: summary.firstMessageAt,
      lastMessageAt: summary.lastMessageAt,
      withNowak,
      withoutNowak: mails.filter((m) => !withNowak.includes(m)),
      aboutBarn: /\bbarns?\b/i.test(content),
      aboutStorm: /storm|gale|damage/i.test(content),
    };
  })
);

let used = threads.filter((t) => t.aboutBarn && t.aboutStorm);
if (used.length === 0) used = threads.filter((t) => t.aboutBarn);

const mails = [...new Map(used.flatMap((t) => t.withNowak).map((m) => [m.id, m])).values()]
  .sort((a, b) => new Date(a.sentAt) - new Date(b.sentAt));

const text = mails
  .map((m) => `${formatDate(m.sentAt)}\nFrom: ${formatAddress(m.from)}\n\n${m.own || "[no text of its own]"}`)
  .join("\n\n==========\n\n");

return {
  mailCount: mails.length,
  text,
  threadsUsed: used.map((t) => ({ subject: t.subject, mails: t.withNowak.length })),
  mailsLeftOutBecauseNowakWasNotOnThem: used.flatMap((t) =>
    t.withoutNowak.map((m) => ({
      date: formatDate(m.sentAt),
      from: formatAddress(m.from),
      to: m.to.map(formatAddress),
      subject: m.subject,
    }))
  ),
  otherNowakThreadsNotUsed: threads
    .filter((t) => !used.includes(t))
    .map((t) => ({
      subject: t.subject,
      from: formatDate(t.firstMessageAt),
      to: formatDate(t.lastMessageAt),
      mentionsBarn: t.aboutBarn,
      mentionsStormOrDamage: t.aboutStorm,
    })),
  attachments: mails
    .filter((m) => m.attachments.length > 0)
    .map((m) => ({
      date: formatDate(m.sentAt),
      from: formatAddress(m.from),
      files: m.attachments.map((a) => a.fileName),
    })),
};
