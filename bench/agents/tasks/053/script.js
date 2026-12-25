const APPROVED_GROSS = 1600;
const DAY = "2026-04-14";

// Read the whole day, because the title in the calendar could also be the German one.
const { orders } = await tools.listCateringOrders({ from: DAY, to: DAY });
const boardOrders = orders.filter((o) => /supervisory\s+board|aufsichtsrat/i.test(o.eventTitle));

if (boardOrders.length === 0) {
  return {
    problem: "No catering order for a supervisory board meeting found on 14 April.",
    meetingsWithCateringThatDay: [...new Set(orders.map((o) => o.eventTitle))],
  };
}

const roundCents = (amount) => Math.round(Number((amount * 100).toFixed(4))) / 100;

const calculate = (list) => {
  const netByRate = new Map();
  for (const line of list.flatMap((o) => o.lines)) {
    // The billed quantity is what counts. It is only missing as long as the order has not been delivered.
    const quantity = line.quantityBilled ?? line.quantityOrdered;
    netByRate.set(line.vatRate, (netByRate.get(line.vatRate) ?? 0) + quantity * line.unitPriceNet);
  }
  const byVatRate = [...netByRate].map(([vatRate, net]) => ({
    vatRate,
    net: roundCents(net),
    vat: roundCents((net * vatRate) / 100),
  }));
  const net = roundCents(byVatRate.reduce((sum, r) => sum + r.net, 0));
  const vat = roundCents(byVatRate.reduce((sum, r) => sum + r.vat, 0));
  return { net, vat, gross: roundCents(net + vat), byVatRate };
};

const charged = boardOrders.filter((o) => o.status !== "cancelled");
const total = calculate(charged);

return {
  total,
  approvedGross: APPROVED_GROSS,
  withinApproval: total.gross <= APPROVED_GROSS,
  leftOfApproval: roundCents(APPROVED_GROSS - total.gross),
  // More than one title here means that the total may cover more than one meeting.
  meetingTitles: [...new Set(charged.map((o) => o.eventTitle))],
  orders: charged.map((o) => ({
    id: o.id,
    eventTitle: o.eventTitle,
    deliveryTime: o.deliveryTime,
    room: o.room,
    status: o.status,
    note: o.note,
    gross: calculate([o]).gross,
    changedQuantities: o.lines
      .filter((l) => l.quantityBilled !== null && l.quantityBilled !== l.quantityOrdered)
      .map((l) => ({ description: l.description, ordered: l.quantityOrdered, billed: l.quantityBilled })),
    linesWithoutBilledQuantity: o.lines.filter((l) => l.quantityBilled === null).map((l) => l.description),
  })),
  cancelledOrdersNotCharged: boardOrders.filter((o) => o.status === "cancelled").map((o) => o.id),
};
