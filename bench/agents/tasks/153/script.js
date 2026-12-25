const FROM = "2026-04-01";
const TO = "2026-04-30";

async function listAllSales() {
  const all = [];
  let cursor = null;
  do {
    const result = await tools.listSales({ from: FROM, to: TO, ...(cursor !== null ? { cursor } : {}) });
    all.push(...result.sales);
    cursor = result.nextCursor;
  } while (cursor !== null);
  return all;
}

const [sales, { members }] = await Promise.all([listAllSales(), tools.listMembers({})]);

const norm = (s) => (s ?? "").trim().replace(/\s+/g, " ").toLowerCase();
const isPaidUp = (member, day) => member.paidPeriods.some((p) => p.from <= day && day <= p.to);

// Several members, such as a family, can share one email address.
const membersByEmail = new Map();
for (const member of members) {
  const email = norm(member.email);
  if (!email) continue;
  if (!membersByEmail.has(email)) membersByEmail.set(email, []);
  membersByEmail.get(email).push(member);
}

const memberSales = sales.filter((s) => s.discount?.name === "Member 15%");
const wrongSales = [];
let totalPence = 0;
for (const sale of memberSales) {
  const day = sale.soldAt.slice(0, 10);
  const matches = membersByEmail.get(norm(sale.customer?.email)) ?? [];
  if (matches.some((m) => isPaidUp(m, day))) continue;

  // The same name on the list with another email or none: perhaps a real member after all.
  const name = norm(sale.customer?.name);
  const sameName = members.filter((m) => name && norm(m.name) === name && !matches.includes(m) && isPaidUp(m, day));

  totalPence += Math.round(sale.discount.amount * 100);
  wrongSales.push({
    date: day,
    name: sale.customer?.name ?? null,
    email: sale.customer?.email ?? null,
    bought: sale.items.map((i) => `${i.quantity} x ${i.name}`).join(", "),
    discount: sale.discount.amount,
    reason: matches.length === 0 ? "email not on the membership list" : "subscription not paid for that day",
    membership: matches.map((m) => ({
      membershipNumber: m.membershipNumber,
      name: m.name,
      joinedOn: m.joinedOn,
      paidPeriods: m.paidPeriods.slice(-2),
    })),
    paidUpMemberWithSameName: sameName.map((m) => ({ membershipNumber: m.membershipNumber, email: m.email })),
  });
}

return {
  from: FROM,
  to: TO,
  salesWithMemberDiscount: memberSales.length,
  salesToNonMembers: wrongSales.length,
  sales: wrongSales,
  totalDiscount: totalPence / 100,
};
