// Everything issued since the start of 2025, up to today.
const documents = [];
let result = await tools.listInvoices({ from: "2025-01-01" });
documents.push(...result.invoices);
while (result.nextPage !== null) {
  result = await tools.listInvoices({ from: "2025-01-01", page: result.nextPage });
  documents.push(...result.invoices);
}

const net2025 = new Map();
const orderedIn2026 = new Set();
for (const d of documents) {
  if (d.status === "void") continue;
  if (d.issuedOn < "2026-01-01") {
    // Credit notes have negative amounts, so adding them takes them off.
    net2025.set(d.customerId, (net2025.get(d.customerId) ?? 0) + d.net);
  } else if (d.type === "invoice") {
    // A credit note since New Year is not an order.
    orderedIn2026.add(d.customerId);
  }
}

const topFive = [...net2025]
  .filter(([customerId, net]) => net > 0 && !orderedIn2026.has(customerId))
  .sort((a, b) => b[1] - a[1])
  .slice(0, 5);

return await Promise.all(
  topFive.map(async ([customerId, net]) => {
    const customer = await tools.getCustomer({ id: customerId });
    return {
      name: customer.name,
      kind: customer.kind,
      city: customer.city,
      askFor: customer.contactPerson ?? (customer.kind === "private" ? customer.name : null),
      phone: customer.phone,
      email: customer.email,
      net2025Euros: Math.round(net * 100) / 100,
    };
  })
);
