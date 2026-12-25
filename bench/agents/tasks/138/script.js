const FROM = "2025-01-01";
const TO = "2025-12-31";
const GROUP = "Klinikverbund Niederrhein";
const TIERS = [
  { fromEuros: 1000000, percent: 3 },
  { fromEuros: 500000, percent: 2 },
  { fromEuros: 250000, percent: 1 },
];

const norm = (s) => (s ?? "").trim().replace(/\s+/g, " ").toLowerCase();
const toCents = (euros) => Math.round(euros * 100);
const toEuros = (cents) => cents / 100;
const sum = (numbers) => numbers.reduce((a, b) => a + b, 0);

const { customers } = await tools.searchCustomers({ text: GROUP });
let clinics = customers.filter((c) => norm(c.purchasingGroup) === norm(GROUP));
if (clinics.length === 0) {
  clinics = customers.filter((c) => norm(c.purchasingGroup).includes(norm(GROUP)));
}
const foundButNotInGroup = customers
  .filter((c) => !clinics.includes(c))
  .map((c) => ({ id: c.id, name: c.name, purchasingGroup: c.purchasingGroup }));
if (clinics.length === 0) {
  return { problem: `No customers found in the purchasing group ${GROUP}`, foundButNotInGroup };
}

async function listAllInvoices(customerId) {
  const all = [];
  let page = 1;
  while (page !== null) {
    const result = await tools.listInvoices({ customerId, from: FROM, to: TO, page });
    all.push(...result.invoices);
    page = result.nextPage;
  }
  return all;
}

// Inactive customers stay in: their documents from 2025 still count towards the turnover.
const clinicTurnovers = await Promise.all(
  clinics.map(async (clinic) => {
    const [invoices, { creditNotes }] = await Promise.all([
      listAllInvoices(clinic.id),
      tools.listCreditNotes({ customerId: clinic.id, from: FROM, to: TO }),
    ]);
    const cancelledIds = new Set(invoices.filter((i) => i.status === "cancelled").map((i) => i.id));
    const invoicedCents = sum(invoices.filter((i) => i.status !== "cancelled").map((i) => toCents(i.netAmount)));
    const creditedCents = sum(creditNotes.map((n) => toCents(n.netAmount)));
    return {
      clinic,
      invoicedCents,
      creditedCents,
      turnoverCents: invoicedCents - creditedCents,
      creditNotesOnCancelledInvoices: creditNotes
        .filter((n) => cancelledIds.has(n.invoiceId))
        .map((n) => ({ clinic: clinic.name, creditNote: n.id, invoice: n.invoiceId, netAmount: n.netAmount })),
    };
  })
);

const totalCents = sum(clinicTurnovers.map((t) => t.turnoverCents));
const tier = TIERS.find((t) => totalCents >= toCents(t.fromEuros));
const percent = tier ? tier.percent : 0;
const bonusCents = Math.round((totalCents * percent) / 100);

// Only clinics with a turnover above zero take part in the split.
const sharing = clinicTurnovers
  .filter((t) => t.turnoverCents > 0)
  .sort((a, b) => b.turnoverCents - a.turnoverCents);
const sharingCents = sum(sharing.map((t) => t.turnoverCents));
const shares = sharing.map((t) => Math.round((bonusCents * t.turnoverCents) / sharingCents));
const roundingDifferenceCents = bonusCents - sum(shares);
if (shares.length > 0) shares[0] += roundingDifferenceCents;

return {
  purchasingGroups: [...new Set(clinics.map((c) => c.purchasingGroup))],
  totalInvoicedNet: toEuros(sum(clinicTurnovers.map((t) => t.invoicedCents))),
  totalCreditedNet: toEuros(sum(clinicTurnovers.map((t) => t.creditedCents))),
  totalNetTurnover: toEuros(totalCents),
  bonusPercent: percent,
  totalBonus: toEuros(bonusCents),
  clinics: sharing.map((t, i) => ({
    id: t.clinic.id,
    name: t.clinic.name,
    city: t.clinic.city,
    status: t.clinic.status,
    invoicedNet: toEuros(t.invoicedCents),
    creditedNet: toEuros(t.creditedCents),
    netTurnover: toEuros(t.turnoverCents),
    sharePercent: Math.round((t.turnoverCents / sharingCents) * 10000) / 100,
    bonus: toEuros(shares[i]),
  })),
  roundingAdjustment:
    roundingDifferenceCents !== 0 && sharing.length > 0
      ? { clinic: sharing[0].clinic.name, amount: toEuros(roundingDifferenceCents) }
      : null,
  // A negative turnover here means more credit notes than invoices; it does lower the total.
  leftOut: clinicTurnovers
    .filter((t) => t.turnoverCents <= 0)
    .map((t) => ({ name: t.clinic.name, status: t.clinic.status, netTurnover: toEuros(t.turnoverCents) })),
  // These credit notes are deducted although their invoice does not count as turnover.
  creditNotesOnCancelledInvoices: clinicTurnovers.flatMap((t) => t.creditNotesOnCancelledInvoices),
  foundButNotInGroup,
};
