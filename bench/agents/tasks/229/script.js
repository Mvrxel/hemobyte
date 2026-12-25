const DAY = 24 * 60 * 60 * 1000;
const today = Date.parse("2026-05-06");
const iso = (time) => new Date(time).toISOString().slice(0, 10);

async function listApprovedInvoices() {
  const first = await tools.listInvoices({ status: "approved", page: 1 });
  const rest = await Promise.all(
    Array.from({ length: Math.max(first.pageCount - 1, 0) }, (_, i) =>
      tools.listInvoices({ status: "approved", page: i + 2 })
    )
  );
  return [first, ...rest].flatMap((r) => r.invoices);
}

const [invoices, { terms }] = await Promise.all([listApprovedInvoices(), tools.listPaymentTerms({})]);
const termsByCode = new Map(terms.map((t) => [t.code, t]));

// Approved invoices whose last discount day has not passed yet.
const candidates = [];
const unknownTerms = [];
for (const invoice of invoices) {
  const t = termsByCode.get(invoice.termsCode);
  if (!t) {
    unknownTerms.push({
      supplier: invoice.supplierName,
      invoiceNumber: invoice.supplierInvoiceNumber,
      termsCode: invoice.termsCode,
    });
    continue;
  }
  if (!t.discountPercent || t.discountDays === null) continue;
  const start = t.countsFrom === "received_date" ? invoice.receivedDate : invoice.invoiceDate;
  const lastDiscountDay = Date.parse(start.slice(0, 10)) + t.discountDays * DAY;
  if (lastDiscountDay >= today) candidates.push({ invoice, percent: t.discountPercent, lastDiscountDay });
}

// Public holidays for every year in which a run could fall.
const firstYear = new Date(today).getUTCFullYear();
const lastYear = candidates.reduce(
  (year, c) => Math.max(year, new Date(c.lastDiscountDay).getUTCFullYear()),
  firstYear
);
const holidayLists = await Promise.all(
  Array.from({ length: lastYear - firstYear + 1 }, (_, i) => tools.listPublicHolidays({ year: firstYear + i }))
);
const holidays = new Set(holidayLists.flatMap((l) => l.holidays.map((h) => h.date)));

function lastRunUpTo(day) {
  for (let time = day; time >= today; time -= DAY) {
    const weekday = new Date(time).getUTCDay();
    if ((weekday === 2 || weekday === 4) && !holidays.has(iso(time))) return time;
  }
  return null;
}

const rows = [];
const discountEndsBeforeNextRun = [];
let totalCents = 0;
for (const { invoice, percent, lastDiscountDay } of candidates) {
  const run = lastRunUpTo(lastDiscountDay);
  if (run === null) {
    discountEndsBeforeNextRun.push({
      supplier: invoice.supplierName,
      invoiceNumber: invoice.supplierInvoiceNumber,
      lastDiscountDay: iso(lastDiscountDay),
    });
    continue;
  }
  const savingCents = Math.round((Math.round(invoice.grossAmount * 100) * percent) / 100);
  totalCents += savingCents;
  rows.push({
    lastRun: iso(run),
    weekday: new Date(run).getUTCDay() === 2 ? "Tuesday" : "Thursday",
    supplier: invoice.supplierName,
    invoiceNumber: invoice.supplierInvoiceNumber,
    grossAmount: invoice.grossAmount,
    discountPercent: percent,
    lastDiscountDay: iso(lastDiscountDay),
    saving: savingCents / 100,
  });
}
rows.sort((a, b) => a.lastRun.localeCompare(b.lastRun) || b.saving - a.saving);

return {
  invoices: rows,
  totalSaving: totalCents / 100,
  discountEndsBeforeNextRun,
  unknownTerms,
};
