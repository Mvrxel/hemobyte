const chat = await tools.getChatTranscript({ caseNumber: "C-55190" });
const REMOVED = "[removed]";

// --- Email addresses, policy numbers and phone numbers ---

const EMAIL = /[\p{L}\p{N}_][\p{L}\p{N}._%+'’-]*@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu;

// Two letters and eight digits, also with spaces. Longer digit runs are not policy numbers.
const POLICY = /(?<![\p{L}\p{N}])([A-Za-z]{2})([\s-]{0,3})(?:\d{8}(?!\d)|\d(?:\s?\d){7}(?!\s?\d))/gu;
// "my order is 12345678" is not a policy number that starts with "is".
const SHORT_WORDS = new Set(
  "am an as at be by do go he id if in is it me my no nr of on or so to up us we".split(" "),
);

const GAP = String.raw`[\s.()-]{0,3}`;
const START = String.raw`(?<![\p{L}\p{N}]|\d[.,:/-])`;
const END = String.raw`(?!:?\d)`;
const NOT_A_DATE = String.raw`(?!\d{1,2}[.-]\d{1,2}[.-](?:\d{4}|\d{2})(?!\d|[.-]\d))`;
const PHONES = [
  // +44 7700 900123, 0044 7700 900123, +44 (0)7700 900123
  String.raw`${START}(?:\+|00)${GAP}44${GAP}0?${GAP}[1-9](?:${GAP}\d){8,9}${END}`,
  // Other countries
  String.raw`${START}(?:\+|00)${GAP}[1-9](?:${GAP}\d){7,13}${END}`,
  // 07700 900123, (020) 7946 0123
  String.raw`${START}${NOT_A_DATE}\(?0(?:${GAP}\d){9,10}${END}`,
  // Mobile number without the leading zero
  String.raw`${START}(?:44${GAP})?7\d{3}${GAP}\d{3}${GAP}\d{3}${END}`,
].map((source) => new RegExp(source, "gu"));

function removeNumbers(text) {
  let result = text.replace(EMAIL, REMOVED).replace(POLICY, (match, letters, gap) => {
    const word = letters.toLowerCase();
    const isWord =
      gap !== "" &&
      SHORT_WORDS.has(word) &&
      (letters !== letters.toUpperCase() || ["id", "no", "nr"].includes(word));
    return isWord ? match : REMOVED;
  });
  for (const phone of PHONES) {
    // Keep a bracket that was opened before the number and is closed after it.
    result = result.replace(phone, (match) => (match.startsWith("(") && !match.includes(")") ? "(" : "") + REMOVED);
  }
  return result;
}

// --- The customer's name ---

// Compare without accents. Every character stays one character, so positions still fit the original.
const fold = (text) =>
  text.replace(/\p{Script=Latin}/gu, (char) => char.normalize("NFD").charAt(0)).replace(/’/g, "'");
const pattern = (name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");

const PARTICLES = new Set(
  "van der den von del della dos das bin ibn the and mac las los ter ten".split(" "),
);
const first = fold((chat.customer.firstName ?? "").normalize("NFC").trim());
const last = fold((chat.customer.lastName ?? "").normalize("NFC").trim());
const nameParts = [first, last]
  .flatMap((name) => name.split(/[\s-]+/))
  .filter((part) => part.length >= 3 && !PARTICLES.has(part.toLowerCase()));
const singleNames = [...new Set([first, last, ...nameParts])]
  .filter((name) => name.length >= 2)
  .sort((a, b) => b.length - a.length);

const alternatives = [];
if (first && last) {
  alternatives.push(
    `(?<full>${pattern(first)}[\\s._-]+(?:\\p{L}\\.?\\s+)?${pattern(last)}|${pattern(last)},?\\s+${pattern(first)})`,
  );
}
if (singleNames.length > 0) alternatives.push(`(?<single>${singleNames.map(pattern).join("|")})`);
const NAME =
  alternatives.length > 0 ? new RegExp(`(?<!\\p{L})(?:${alternatives.join("|")})(?!\\p{L})`, "giu") : null;

// Names that are also everyday words: "I will", "May I ask", "the price".
const EVERYDAY_WORDS = new Set(
  (
    "an do so my ho ha le art bell best bill bird black booth brown bush case cash chance chase church cook cross " +
    "daisy dawn day dean drew early english faith field fish flower ford forest fox frank french gale gene grace " +
    "grant gray green hall hand harmony heath heather hill holly hope house hunt hunter iris ivy jack jasmine joy " +
    "june king lane law lily little long love major mark marsh may mercy miles moon moore new noble north olive page " +
    "park pat patience pearl penny pierce poppy porter power price ray read reed rich rob robin rock rose ruby rusty " +
    "sage sandy savage sharp short sky small stone storm street strong sue summer sunny swift temple tie trinity " +
    "violet wade ward water way webb wells west white will wise wood woods young"
  ).split(" "),
);
const SAYS_NAME = /\bname(?:'s| is|:)?\s*$/i;
const INTRODUCES = /(?:\bi'm|\bi am|\bname(?:'s| is|:)?|\bthis is|\bit's)\s*$/i;
const agentName = fold((chat.agentName ?? "").normalize("NFC").trim()).toLowerCase();

function meansCustomer(word, before, after, sender) {
  const lower = word.toLowerCase();
  if (EVERYDAY_WORDS.has(lower)) {
    if (word === lower || word === word.toUpperCase()) {
      if (!SAYS_NAME.test(before)) return false;
    } else if (/(?:^|[.!?\n]\s*)$/.test(before) && !/^(?:\s*$|\s*[,!.?]|'s\b)/.test(after)) {
      return false; // Capital letter only because the sentence starts here
    }
  }
  // The agent goes by the same name: work out from the context who is meant.
  if (lower === agentName) {
    if (sender === "customer") return INTRODUCES.test(before);
    if (sender === "agent") {
      return !(
        INTRODUCES.test(before) ||
        /\b(?:with|to)\s+$/i.test(before) ||
        /^\s+(?:here|speaking)\b/i.test(after) ||
        (/\b(?:regards|wishes|sincerely),?\s*$/i.test(before) && /^[\s.!]*$/.test(after))
      );
    }
    return !(
      /\b(?:with|to|by|from|agent|colleague|adviser|advisor)\s+$/i.test(before) ||
      /^\s+(?:is|has|will|from|joined|left)\b/i.test(after)
    );
  }
  return true;
}

function replaceName(text, sender) {
  if (!NAME) return { text, left: [] };
  const folded = fold(text);
  const left = [];
  let result = "";
  let position = 0;
  for (const match of folded.matchAll(NAME)) {
    const end = match.index + match[0].length;
    const { single } = match.groups;
    if (single && !meansCustomer(single, folded.slice(0, match.index), folded.slice(end), sender)) {
      if (single !== single.toLowerCase()) left.push(text.slice(match.index, end));
      continue;
    }
    result += `${text.slice(position, match.index)}Customer`;
    position = end;
  }
  return { text: result + text.slice(position), left };
}

// --- One line per message ---

const SENDERS = { customer: "Customer", agent: "Agent", bot: "Bot" };
const checkByHand = [];
const lines = chat.messages.map((message) => {
  const { text, left } = replaceName(removeNumbers(message.text.normalize("NFC")), message.sender);
  const time = message.sentAt.slice(0, 19).replace("T", " ");
  const line = `${time} ${SENDERS[message.sender] ?? message.sender}: ${text.trim().replace(/\s*[\r\n]+\s*/g, " ")}`;

  const withoutDates = text.replace(/\b(?:\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[.-]\d{1,2}[.-]\d{4})\b/g, "");
  if (withoutDates.includes("@")) checkByHand.push({ reason: "still contains an @", line });
  if (/\d(?:[\s.-]?\d){6,}/.test(withoutDates)) {
    checkByHand.push({ reason: "still contains a long number that is neither a phone nor a policy number", line });
  }
  if (left.length > 0) {
    checkByHand.push({ reason: `"${left.join(", ")}" was left because it does not seem to mean the customer`, line });
  }
  return line;
});

return { caseNumber: chat.caseNumber, messageCount: lines.length, checkByHand, transcript: lines.join("\n") };
