const paymentsById = new Map();
let cursor = null;
do {
  const input = { from: "2026-01-01", to: "2026-03-31" };
  if (cursor !== null) input.cursor = cursor;
  const result = await tools.listPayments(input);
  for (const payment of result.payments) paymentsById.set(payment.id, payment);
  cursor = result.nextCursor;
} while (cursor !== null);

// Two spellings are the same number if they agree without separators ("INV-2026-001" and "INV2026001")
// or if their parts agree without zeros in front ("INV-2026-001" and "INV-2026-1").
function invoiceKeys(invoiceNumber) {
  const text = invoiceNumber.normalize("NFKC").toUpperCase();
  const joined = text.replace(/[^\p{L}\d]+/gu, "").replace(/(^|\D)0+(?=\d)/g, "$1");
  const parts = (text.match(/\p{L}+|\d+/gu) ?? []).map((part) => part.replace(/^0+(?=\d)/, ""));
  return [`joined:${joined}`, `parts:${parts.join("|")}`];
}

function dollars(cents) {
  const [whole, decimals] = (cents / 100).toFixed(2).split(".");
  return `$${whole.replace(/\B(?=(\d{3})+$)/g, ",")}.${decimals}`;
}

// Entries without any digit, such as "n/a", are not invoice numbers.
const counted = [...paymentsById.values()].filter(
  (payment) =>
    (payment.status === "cleared" || payment.status === "issued") &&
    payment.amount > 0 &&
    payment.supplierInvoiceNumber !== null &&
    /\d/.test(payment.supplierInvoiceNumber)
);

const bySupplierAndAmount = new Map();
for (const payment of counted) {
  const key = `${payment.supplierId}|${Math.round(payment.amount * 100)}`;
  if (!bySupplierAndAmount.has(key)) bySupplierAndAmount.set(key, []);
  bySupplierAndAmount.get(key).push(payment);
}

const duplicates = [];
for (const payments of bySupplierAndAmount.values()) {
  let groups = [];
  for (const payment of payments) {
    const merged = { keys: new Set(invoiceKeys(payment.supplierInvoiceNumber)), payments: [payment] };
    const others = [];
    for (const group of groups) {
      if ([...group.keys].some((key) => merged.keys.has(key))) {
        group.keys.forEach((key) => merged.keys.add(key));
        merged.payments.push(...group.payments);
      } else {
        others.push(group);
      }
    }
    groups = [...others, merged];
  }
  for (const group of groups) {
    if (group.payments.length > 1) {
      duplicates.push(group.payments.sort((a, b) => a.paidOn.localeCompare(b.paidOn)));
    }
  }
}
duplicates.sort((a, b) => a[0].paidOn.localeCompare(b[0].paidOn));

let totalCents = 0;
const cases = duplicates.map((payments) => {
  const amountCents = Math.round(payments[0].amount * 100);
  const claimCents = amountCents * (payments.length - 1);
  totalCents += claimCents;
  return {
    supplier: payments[0].supplierName,
    amount: dollars(amountCents),
    timesPaid: payments.length,
    toClaimBack: dollars(claimCents),
    payments: payments.map((payment) => ({
      paidOn: payment.paidOn,
      invoiceNumberAsTyped: payment.supplierInvoiceNumber,
      status: payment.status,
      method: payment.method,
      branch: payment.branch,
      enteredBy: payment.enteredBy,
      paymentId: payment.id,
    })),
  };
});

return {
  period: "2026-01-01 to 2026-03-31",
  paymentsRead: paymentsById.size,
  paymentsCompared: counted.length,
  casesCount: cases.length,
  cases,
  totalToClaimBackCad: dollars(totalCents),
};
