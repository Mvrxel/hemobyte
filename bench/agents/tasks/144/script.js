const PAGE_SIZE = 100;

// The search has no pages, so older mails are fetched by moving `before` back.
async function mailsFromVerhagen(after) {
  const found = new Map();
  let before;
  while (true) {
    const batch = await tools.searchMail({
      from: "Verhagen",
      limit: PAGE_SIZE,
      ...(after ? { after } : {}),
      ...(before ? { before } : {}),
    });
    const countBefore = found.size;
    for (const mail of batch) found.set(mail.id, mail);
    if (batch.length < PAGE_SIZE || found.size === countBefore) break;
    before = batch[batch.length - 1].sentAt;
  }
  const mails = [...found.values()];
  const fromJoost = mails.filter((m) => /joost|\bj[._-]?verhagen/i.test(`${m.from.name} ${m.from.address}`));
  return fromJoost.length > 0 ? fromJoost : mails;
}

async function readMails(summaries) {
  const mails = [];
  for (let i = 0; i < summaries.length; i += 10) {
    mails.push(...(await Promise.all(summaries.slice(i, i + 10).map((m) => tools.getMail({ id: m.id })))));
  }
  return mails;
}

const ULTRASOUND = /ultra[\s-]?sound|ultrason|echogra/i;
const AGREEMENT = /framework|agreement|contract|raamovereenkomst/i;
const SIGNED = /(?<![a-z])signed|countersigned|getekend/i;

function rate(mail) {
  const files = mail.attachments.filter((a) => !a.isInline);
  const fileNames = files.map((a) => a.fileName).join(" ");
  const text = `${mail.subject} ${mail.bodyText} ${fileNames}`;
  const score =
    (ULTRASOUND.test(text) ? 4 : 0) +
    (/framework|raamovereenkomst/i.test(text) ? 3 : 0) +
    (SIGNED.test(text) ? 2 : 0) +
    (AGREEMENT.test(fileNames) ? 1 : 0) +
    (SIGNED.test(fileNames) ? 1 : 0);
  return { mail, files, score, isMatch: ULTRASOUND.test(text) && AGREEMENT.test(text) };
}

async function findCandidates(after) {
  const summaries = await mailsFromVerhagen(after);
  const mails = await readMails(summaries.filter((m) => m.hasAttachments));
  return mails
    .map(rate)
    .filter((c) => c.files.length > 0)
    .sort((a, b) => b.score - a.score || b.mail.sentAt.localeCompare(a.mail.sentAt));
}

let searchedFrom = "2026-09-01";
let candidates = await findCandidates(searchedFrom);
if (!candidates.some((c) => c.isMatch)) {
  // Perhaps it was not in autumn after all.
  searchedFrom = null;
  candidates = await findCandidates();
}

const matches = candidates.filter((c) => c.isMatch);
const others = candidates.filter((c) => !c.isMatch);

const result = {
  searchedFrom: searchedFrom ?? "whole mailbox",
  // Best match first. Read the texts to tell the signed agreement from drafts and other versions.
  matches: matches.slice(0, 10).map(({ mail, files, score }) => ({
    score,
    from: mail.from,
    sentAtUtc: mail.sentAt,
    subject: mail.subject,
    text: mail.bodyText.slice(0, 1500),
    files: files.map((f) => ({ fileName: f.fileName, contentType: f.contentType })),
  })),
  furtherMatches: Math.max(0, matches.length - 10),
  otherMailsWithFiles: others.slice(0, 15).map(({ mail, files }) => ({
    from: mail.from.name,
    sentAtUtc: mail.sentAt,
    subject: mail.subject,
    files: files.map((f) => f.fileName),
  })),
};

if (matches.length === 0) {
  const fromAnyone = await tools.searchMail({ query: "ultrasound agreement", limit: 25 });
  result.mailsFromAnyoneAboutIt = fromAnyone.map((m) => ({
    from: m.from,
    sentAtUtc: m.sentAt,
    subject: m.subject,
    snippet: m.snippet,
    hasAttachments: m.hasAttachments,
  }));
}

return result;
