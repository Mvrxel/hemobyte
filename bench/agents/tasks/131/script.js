const thursday = "2026-07-16";
const friday = "2026-07-17";

const [thursdayDrops, fridayDrops] = await Promise.all([
  tools.listDeliveries({ from: thursday, to: thursday }),
  tools.listDeliveries({ from: friday, to: friday }),
]);

const byCustomer = new Map();
for (const drop of thursdayDrops) {
  if (drop.status !== "scheduled") continue;
  if (!byCustomer.has(drop.customerId)) byCustomer.set(drop.customerId, []);
  byCustomer.get(drop.customerId).push(drop);
}

const clock = (time) => {
  const [hour, minute] = time.split(":").map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
};
const windowOf = (drop) => `between ${clock(drop.windowStart)} and ${clock(drop.windowEnd)}`;

const moved = [];
const texted = [];
const toCall = [];
const notMoved = [];

await Promise.all(
  [...byCustomer].map(async ([customerId, drops]) => {
    let customer = null;
    let lookupError = null;
    try {
      customer = await tools.getCustomer({ customerId });
    } catch (error) {
      lookupError = error.message;
    }
    const who = {
      name: customer?.name ?? `unknown (customer ${customerId})`,
      contact: customer?.contact ?? null,
      phone: customer?.phone ?? null,
      mobile: customer?.mobile ?? null,
    };

    const movedHere = [];
    for (const drop of drops) {
      try {
        await tools.updateDelivery({ deliveryId: drop.id, date: friday });
        movedHere.push(drop);
        moved.push({ name: who.name, window: windowOf(drop), address: drop.address, items: drop.items, note: drop.note });
      } catch (error) {
        notMoved.push({ ...who, window: windowOf(drop), address: drop.address, error: error.message });
      }
    }
    // Nobody gets a text about a drop that is still on Thursday.
    if (movedHere.length === 0) return;

    const windows = [...new Set(movedHere.map(windowOf))].join(" and ");
    const callEntry = { ...who, email: customer?.email ?? null, address: movedHere[0].address, newTime: `Friday, July 17, ${windows}` };
    if (!customer) {
      toCall.push({ ...callEntry, reason: `Customer record could not be read: ${lookupError}` });
      return;
    }
    if (!customer.mobile) {
      toCall.push({ ...callEntry, reason: "No number for texts on file" });
      return;
    }

    const delivery = movedHere.length > 1 ? "deliveries have" : "delivery has";
    const body =
      `Hi ${customer.contact ?? customer.name}, your ${delivery} been moved from Thursday, July 16 to Friday, July 17, ` +
      `${windows} (same time as planned). Wendell from Stony Brook Farm`;
    try {
      await tools.sendText({ to: customer.mobile, body });
      texted.push({ name: who.name, body });
    } catch (error) {
      toCall.push({ ...callEntry, reason: `Text failed: ${error.message}` });
    }
  })
);

return {
  moved,
  texted,
  toCall,
  notMoved,
  // Drops that were on Friday before the move, in case the day gets too full.
  alreadyOnFriday: fridayDrops
    .filter((drop) => drop.status === "scheduled")
    .map((drop) => ({ window: windowOf(drop), address: drop.address, items: drop.items })),
};
