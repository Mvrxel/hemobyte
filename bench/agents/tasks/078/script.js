// Last week: Monday 2 to Sunday 8 February 2026.
const weekStart = "2026-02-02";
const weekEnd = "2026-02-08";
const equipmentDiscountPercent = 12;

const { quotes: found } = await tools.searchQuotes({ customerName: "Trent Valley" });
const named = found.filter((q) => q.customerName.toLowerCase().includes("trent valley nhs trust"));
const quotes = named.length > 0 ? named : found;

const summary = ({ quoteNumber, revision, customerName, status, sentOn }) => ({
  quoteNumber,
  revision,
  customerName,
  status,
  sentOn,
});

const sent = quotes.filter((q) => q.sentOn !== null && q.status !== "draft");
let candidates = sent.filter((q) => q.sentOn >= weekStart && q.sentOn <= weekEnd);
let note = null;
if (candidates.length === 0) {
  const latest = [...sent].sort((a, b) => b.sentOn.localeCompare(a.sentOn) || b.revision - a.revision)[0];
  if (!latest) return { problem: "No quote was sent to this customer.", quotes: quotes.map(summary) };
  candidates = [latest];
  note = "No quote was sent last week. This is the one sent most recently.";
}

// Of each quote, take the newest revision that was sent in that week.
const newest = new Map();
for (const quote of candidates) {
  const current = newest.get(quote.quoteNumber);
  if (!current || quote.revision > current.revision) newest.set(quote.quoteNumber, quote);
}

const calculate = (lines, discountPercent) => {
  const netByRate = new Map(); // VAT rate -> pence
  for (const line of lines) {
    const full = Math.round(line.quantity * line.unitPrice * 100);
    const pence = line.category === "equipment" ? (full * (100 - discountPercent)) / 100 : full;
    netByRate.set(line.vatRate, (netByRate.get(line.vatRate) ?? 0) + pence);
  }
  let net = 0;
  let vat = 0;
  const vatByRate = [];
  for (const [rate, pence] of netByRate) {
    const rateNet = Math.round(pence);
    const rateVat = Math.round((rateNet * rate) / 100);
    net += rateNet;
    vat += rateVat;
    vatByRate.push({ vatRate: rate, net: rateNet / 100, vat: rateVat / 100 });
  }
  return { net: net / 100, vat: vat / 100, total: (net + vat) / 100, vatByRate };
};

const results = await Promise.all(
  [...newest.values()].map(async ({ id }) => {
    const quote = await tools.getQuote({ id });
    const included = quote.lines.filter((line) => !line.optional);
    const describe = ({ description, category, quantity, unitPrice, vatRate }) => ({
      description,
      category,
      quantity,
      unitPrice,
      vatRate,
    });
    return {
      ...summary(quote),
      validUntil: quote.validUntil,
      currency: quote.currency,
      withDiscount: calculate(included, equipmentDiscountPercent),
      asSent: calculate(included, 0),
      linesInTotal: included.map(describe),
      optionalLinesNotInTotal: quote.lines.filter((line) => line.optional).map(describe),
      newerRevisions: quotes
        .filter((q) => q.quoteNumber === quote.quoteNumber && q.revision > quote.revision)
        .map(summary),
    };
  }),
);

return { note, equipmentDiscountPercent, quotes: results };
