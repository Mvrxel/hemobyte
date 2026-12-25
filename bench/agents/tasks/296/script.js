const WAREHOUSE = "RTM";
const STRIKE_DAY = "2026-11-17";
const REASON = "Strike 17 November";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const messageOf = (error) => String((error && error.message) || error);

// "Warehouse system busy" means that nothing has changed, so the call can be repeated.
async function whenNotBusy(call) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await call();
    } catch (error) {
      if (attempt >= 8 || !/system busy/i.test(messageOf(error))) throw error;
      await sleep(Math.min(500 * 2 ** (attempt - 1), 5000));
    }
  }
}

// 1. Read all shipments before changing any.
const shipments = new Map();
let page = 1;
while (page) {
  const currentPage = page;
  const result = await whenNotBusy(() =>
    tools.listShipments({ warehouse: WAREHOUSE, plannedDeparture: STRIKE_DAY, page: currentPage })
  );
  for (const shipment of result.shipments) shipments.set(shipment.id, shipment);
  page = result.nextPage;
}

// 2. Put them on hold.
const held = [];
const notHeld = [];
const onHoldForOtherReason = [];
const alreadyDeparted = [];
let cancelledCount = 0;

for (const shipment of shipments.values()) {
  if (shipment.status === "cancelled") {
    cancelledCount++;
  } else if (shipment.status === "departed") {
    alreadyDeparted.push(shipment);
  } else if (shipment.status === "on_hold") {
    // Shipments that somebody has already put on hold for the strike belong in the email as well.
    if (shipment.holdReason === REASON) held.push(shipment);
    else onHoldForOtherReason.push(shipment);
  } else if (shipment.status === "loaded") {
    notHeld.push({ shipment, why: "already loaded on a sealed trailer" });
  } else {
    try {
      await whenNotBusy(() => tools.holdShipment({ shipmentId: shipment.id, reason: REASON }));
      held.push(shipment);
    } catch (error) {
      notHeld.push({ shipment, why: messageOf(error) });
    }
  }
}

// 3. Look up the customers.
const customers = new Map();
const customerErrors = new Map();
const customerIds = new Set(
  [...held, ...notHeld.map((n) => n.shipment), ...onHoldForOtherReason].map((s) => s.customerId)
);
for (const customerId of customerIds) {
  try {
    customers.set(customerId, await tools.getCustomer({ customerId }));
  } catch (error) {
    customerErrors.set(customerId, messageOf(error));
  }
}

// 4. One email for each customer with shipments that are now on hold.
const heldByCustomer = new Map();
for (const shipment of held) {
  const list = heldByCustomer.get(shipment.customerId) ?? [];
  list.push(shipment);
  heldByCustomer.set(shipment.customerId, list);
}

const emailed = [];
const customersWithoutEmail = [];
const emailFailed = [];
const customerNotFound = [];

for (const [customerId, list] of heldByCustomer) {
  const shipmentIds = list.map((s) => s.id);
  const customer = customers.get(customerId);
  if (!customer) {
    customerNotFound.push({ customerId, shipmentIds, error: customerErrors.get(customerId) });
    continue;
  }

  const contact = {
    customer: customer.name,
    contactName: customer.contactName,
    phone: customer.phone,
    shipmentIds,
  };
  const email = (customer.email ?? "").trim();
  if (!email) {
    customersWithoutEmail.push(contact);
    continue;
  }

  const one = list.length === 1;
  const body = `Dear ${customer.contactName || customer.name},

Because of a strike at our Rotterdam warehouse on Tuesday 17 November, no shipments can leave from there on that day. We have therefore had to put the following ${one ? "shipment" : "shipments"} on hold:

${list.map((s) => `- ${s.id} (to ${s.destinationCity})`).join("\n")}

We will send you a new date as soon as we have one.

We apologise for the inconvenience.

Kind regards,
The logistics team`;

  try {
    await tools.sendEmail({
      to: email,
      subject: `Your ${one ? "shipment" : "shipments"} from Rotterdam on 17 November ${one ? "is" : "are"} on hold`,
      body,
    });
    emailed.push({ customer: customer.name, email, shipmentIds });
  } catch (error) {
    emailFailed.push({ ...contact, email, error: messageOf(error) });
  }
}

const present = (shipment) => {
  const customer = customers.get(shipment.customerId);
  return {
    shipmentId: shipment.id,
    customer: customer ? customer.name : shipment.customerId,
    phone: customer ? customer.phone : null,
    destinationCity: shipment.destinationCity,
    carrier: shipment.carrier,
  };
};

return {
  shipmentsPlannedForTomorrow: shipments.size,
  onHoldForStrike: held.length,
  couldNotBePutOnHold: notHeld.map(({ shipment, why }) => ({ ...present(shipment), why })),
  alreadyOnHoldForOtherReason: onHoldForOtherReason.map((s) => ({
    ...present(s),
    holdReason: s.holdReason,
  })),
  alreadyDeparted: alreadyDeparted.map((s) => s.id),
  cancelledCount,
  emailed,
  customersWithoutEmail,
  emailFailed,
  customerNotFound,
};
