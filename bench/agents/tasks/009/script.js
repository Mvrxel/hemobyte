const { messages } = await tools.readChat({ since: "2026-03-08" });
const posts = messages.filter((m) => m.kind !== "system");

function addressesIn(text) {
  if (!text) return [];
  const plain = text
    // "anna (at) example (dot) org" and "anna @ example.org"
    .replace(/\s*[([{]\s*at\s*[)\]}]\s*/gi, "@")
    .replace(/\s*[([{]\s*dot\s*[)\]}]\s*/gi, ".")
    .replace(/([\p{L}\p{N}])\s+@\s+(?=[\p{L}\p{N}-]+\.\p{L})/gu, "$1@");
  const found = plain.match(/[\p{L}\p{N}._%+'’-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu) || [];
  return found.map((address) => address.replace(/^['’.-]+|-+$/g, "").toLowerCase());
}

// Find the question: a message from Sunday about email addresses for the newsletter.
const mondayStart = Date.parse("2026-03-09T00:00:00Z");
const sunday = posts.filter((m) => m.text && Date.parse(m.sentAt) < mondayStart);
const aboutEmail = (m) => /e-?mail|address/i.test(m.text);
const aboutNewsletter = (m) => /newsletter/i.test(m.text);
const candidates =
  [
    sunday.filter((m) => aboutEmail(m) && aboutNewsletter(m)),
    sunday.filter(aboutNewsletter),
    sunday.filter(aboutEmail),
  ].find((list) => list.length > 0) || [];
const replyCount = (m) => posts.filter((p) => p.replyToId === m.id).length;
const question = candidates.reduce(
  (best, m) => (best === null || replyCount(m) > replyCount(best) ? m : best),
  null,
);

const byId = new Map(posts.map((m) => [m.id, m]));
const describe = (m) => {
  const parent = m.replyToId && m.replyToId !== question?.id ? byId.get(m.replyToId) : null;
  return {
    sender: m.senderName,
    sentAt: m.sentAt,
    kind: m.kind,
    text: m.text,
    ...(parent ? { inReplyTo: `${parent.senderName}: ${(parent.text || parent.kind).slice(0, 120)}` } : {}),
  };
};

const questionIndex = question ? posts.indexOf(question) : -1;
const afterQuestion = posts.slice(questionIndex + 1);
const answers = afterQuestion.filter(
  (m) => m.senderName !== question?.senderName && addressesIn(m.text).length > 0,
);
const addresses = [...new Set(answers.flatMap((m) => addressesIn(m.text)))];

const answerIds = new Set(answers.map((m) => m.id));
const answerSenders = new Set(answers.map((m) => m.senderName));

return {
  question: question ? describe(question) : null,
  bccLine: addresses.join(", "),
  count: addresses.length,
  // The messages behind the line, to spot corrections and addresses that are not meant for the newsletter.
  answers: answers.map((m) => ({ ...describe(m), addresses: addressesIn(m.text) })),
  // Not in the line: addresses in the asker's own messages or from before the question.
  addressesLeftOut: posts
    .filter((m) => !answerIds.has(m.id) && addressesIn(m.text).length > 0)
    .map((m) => ({ ...describe(m), addresses: addressesIn(m.text) })),
  // No readable address, but possibly an answer, a correction or a "please leave me out".
  messagesToCheck: afterQuestion
    .filter(
      (m) =>
        addressesIn(m.text).length === 0 &&
        ((question && m.replyToId === question.id) ||
          answerIds.has(m.replyToId) ||
          answerSenders.has(m.senderName) ||
          /@|\bat\b.+\bdot\b|e-?mail|newsletter|address/i.test(m.text || "")),
    )
    .map(describe),
};
