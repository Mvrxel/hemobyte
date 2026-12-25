const { accounts } = await tools.listAccounts({ city: "Geelong", type: "customer" });
if (accounts.length === 0) return { customers: [] };

// Orders come newest first; ask for more only if all the ones we got were cancelled.
async function getLastOrderDate(accountId) {
  for (let limit = 50; ; limit *= 4) {
    const { orders } = await tools.listOrders({ accountId, limit });
    const last = orders.find((o) => o.status !== "cancelled");
    if (last) return last.orderDate;
    if (orders.length < limit) return null;
  }
}

const [{ cases }, details] = await Promise.all([
  tools.listCases({ accountIds: accounts.map((a) => a.id) }),
  Promise.all(
    accounts.map(async (account) => {
      const [{ contacts }, { deals }, lastOrderDate] = await Promise.all([
        tools.listContacts({ accountId: account.id }),
        tools.listDeals({ accountId: account.id, status: "open" }),
        getLastOrderDate(account.id),
      ]);
      return { account, contacts, deals, lastOrderDate };
    })
  ),
]);

const openComplaints = new Map();
for (const c of cases) {
  if (c.type === "complaint" && c.status !== "closed") {
    openComplaints.set(c.accountId, (openComplaints.get(c.accountId) ?? 0) + 1);
  }
}

const customers = details.map(({ account, contacts, deals, lastOrderDate }) => {
  const main = contacts.find((c) => c.isPrimary);
  const row = {
    customer: account.name,
    mainContact: main?.name ?? null,
    phone: main?.phone ?? null,
    openDealsValueAud: deals.reduce((sum, d) => sum + (d.value ?? 0), 0),
    openDeals: deals.length,
    openDealsWithoutEstimate: deals.filter((d) => d.value === null).length,
    lastOrderDate,
    openComplaints: openComplaints.get(account.id) ?? 0,
  };
  if (!row.phone) {
    row.otherContactsWithPhone = contacts
      .filter((c) => !c.isPrimary && c.phone)
      .map((c) => ({ name: c.name, jobTitle: c.jobTitle, phone: c.phone }));
  }
  return row;
});

customers.sort(
  (a, b) =>
    Number(b.openComplaints > 0) - Number(a.openComplaints > 0) ||
    b.openDealsValueAud - a.openDealsValueAud ||
    a.customer.localeCompare(b.customer)
);

return { customers };
