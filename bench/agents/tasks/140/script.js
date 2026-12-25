const ENTITIES = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ensp: " ", emsp: " ", thinsp: " ", shy: "",
  ndash: "–", mdash: "—", hellip: "…", lsquo: "‘", rsquo: "’", sbquo: "‚", ldquo: "“", rdquo: "”", bdquo: "„",
  laquo: "«", raquo: "»", bull: "•", middot: "·", times: "×", deg: "°", pound: "£", euro: "€", cent: "¢",
  copy: "©", reg: "®", trade: "™", frac12: "½", frac14: "¼", frac34: "¾", sup2: "²", sup3: "³", prime: "′", Prime: "″",
  szlig: "ß", aelig: "æ", AElig: "Æ", oelig: "œ", OElig: "Œ", oslash: "ø", Oslash: "Ø", aring: "å", Aring: "Å",
};
const ACCENTS = { acute: "́", grave: "̀", circ: "̂", uml: "̈", tilde: "̃", cedil: "̧", caron: "̌" };

function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+\d*);/gi, (whole, name) => {
    if (name[0] === "#") {
      const code = /^#x/i.test(name) ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
    }
    if (Object.hasOwn(ENTITIES, name)) return ENTITIES[name];
    const accented = name.match(/^([a-z])(acute|grave|circ|uml|tilde|cedil|caron)$/i);
    if (accented && ACCENTS[accented[2]]) return (accented[1] + ACCENTS[accented[2]]).normalize("NFC");
    return whole;
  });
}

function firstParagraph(html) {
  const plain = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/\s+/g, " ")
    .replace(/<br\b[^>]*>/gi, " ")
    .replace(/<\/?(p|div|h[1-6]|ul|ol|li|blockquote|section|article|table|tr|td|th|figure|figcaption|hr)\b[^>]*>/gi, "\n")
    .replace(/<\/?[a-z][^>]*>/gi, "");
  return (
    plain
      .split("\n")
      .map((paragraph) => decodeEntities(paragraph).replace(/\s+/g, " ").trim())
      .find((paragraph) => paragraph !== "") ?? ""
  );
}

const ALWAYS_ABBREVIATED = new Set(["mr", "mrs", "ms", "dr", "prof", "st", "rev", "capt", "col", "gen", "sgt", "lt", "hon", "messrs", "mme", "mlle", "e.g", "i.e", "vs", "cf", "incl"]);
const ABBREVIATED_BEFORE_NUMBER = new Set(["no", "nos", "c", "ca", "approx", "p", "pp", "vol", "vols", "fig", "figs", "est", "b", "d"]);

function firstSentence(html) {
  const text = firstParagraph(html);
  for (const match of text.matchAll(/[.!?…]+["'”’»)\]]*(?=\s|$)/g)) {
    const end = match.index + match[0].length;
    const before = text.slice(0, match.index);
    const rest = text.slice(end).trimStart();
    if (rest === "") return text;
    if (/^["'“‘«(\[]*\p{Ll}/u.test(rest)) continue;
    if (match[0][0] === "." && !match[0].startsWith("..")) {
      const word = before.match(/[^\s"'“”‘’«»()\[\]]*$/)[0];
      const lower = word.toLowerCase();
      if (ALWAYS_ABBREVIATED.has(lower)) continue;
      if (ABBREVIATED_BEFORE_NUMBER.has(lower) && /^\d/.test(rest)) continue;
      // Initials such as "J. M. W. Turner", but not kings and queens such as "Elizabeth I."
      const isInitial = /^(\p{Lu}\.)*\p{Lu}$/u.test(word) && word.length === 1;
      const isRegnalNumber = /^[IVX]$/.test(word) && /\p{Ll}\s$/u.test(before.slice(0, -1));
      if (isInitial && !isRegnalNumber) continue;
    }
    return text.slice(0, end);
  }
  return text;
}

const issues = await tools.listNewsletterIssues({ status: "sent" });
const lastIssue = issues
  .filter((issue) => issue.sentAt !== null)
  .sort((a, b) => Date.parse(b.sentAt) - Date.parse(a.sentAt))[0];
if (!lastIssue) {
  return { problem: "No newsletter issue has been sent yet, so there is no starting date. No draft was saved." };
}
const since = Date.parse(lastIssue.sentAt);

const addedSince = new Map();
let page = 1;
while (page !== null) {
  const result = await tools.listShopProducts({ page });
  for (const product of result.products) {
    if (Date.parse(product.addedAt) > since) addedSince.set(product.id, product);
  }
  // The most recently added products come first, so nothing new follows an older one.
  const last = result.products[result.products.length - 1];
  page = last && Date.parse(last.addedAt) <= since ? null : result.nextPage;
}

const newProducts = [...addedSince.values()].sort((a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt));
const included = newProducts.filter((product) => product.published && product.stock > 0);
const leftOut = newProducts
  .filter((product) => !included.includes(product))
  .map((product) => ({
    name: product.name,
    reason: [product.published ? null : "not visible in the shop yet", product.stock > 0 ? null : "sold out"].filter(Boolean).join(", "),
  }));

const lastIssueInfo = { subject: lastIssue.subject, sentAt: lastIssue.sentAt };
if (included.length === 0) {
  return { problem: "There is nothing new to show. No draft was saved.", lastIssue: lastIssueInfo, leftOut };
}

const items = included.map((product) => ({
  name: product.name.trim(),
  price: `£${(product.pricePence / 100).toFixed(2)}`,
  sentence: firstSentence(product.descriptionHtml ?? ""),
  url: product.url,
}));

const text = [
  "New in the shop",
  ...items.map((item) => [item.name, item.price, item.sentence, item.url].filter((line) => line !== "").join("\n")),
].join("\n\n");

const draft = await tools.saveDraft({ title: "New in the shop, 26 November", text });

return {
  draft,
  lastIssue: lastIssueInfo,
  itemsCount: items.length,
  text,
  itemsWithoutDescription: items.filter((item) => item.sentence === "").map((item) => item.name),
  leftOut,
};
