const code = "RH2511B";
const isBatch = (value) => value.trim().toUpperCase() === code;

const batches = await tools.listBatches({});
const batch = batches.find((b) => isBatch(b.code)) ?? null;

// Nothing from the batch can have been shipped before it was made. If the batch is not listed, search all parcels.
const shipments = [];
let page = 1;
while (page !== null) {
  const result = await tools.listShipments({ ...(batch ? { shippedFrom: batch.madeOn } : {}), page });
  shipments.push(...result.shipments);
  page = result.nextPage;
}

const parcels = shipments
  .map((s) => ({
    ...s,
    bottles: s.items.filter((item) => isBatch(item.batchCode)).reduce((sum, item) => sum + item.quantity, 0),
  }))
  .filter((s) => s.bottles > 0);
const returned = parcels.filter((s) => s.status === "returned_to_sender");
const sent = parcels.filter((s) => s.status !== "returned_to_sender");

// Loads each id once, 10 at a time. A failed lookup is kept, so that nobody drops off the list unnoticed.
const loadAll = async (ids, load) => {
  const unique = [...new Set(ids)];
  const loaded = new Map();
  for (let i = 0; i < unique.length; i += 10) {
    await Promise.all(
      unique.slice(i, i + 10).map(async (id) => {
        try {
          loaded.set(id, { value: await load(id) });
        } catch (error) {
          loaded.set(id, { error: String(error?.message ?? error) });
        }
      }),
    );
  }
  return loaded;
};

const orders = await loadAll(
  sent.map((s) => s.orderId),
  (orderId) => tools.getOrder({ orderId }),
);
const customers = await loadAll(
  [...orders.values()].map((o) => o.value?.customerId).filter(Boolean),
  (customerId) => tools.getCustomer({ customerId }),
);

const addOnce = (map, key, value) => {
  if (!map.has(key)) map.set(key, value);
};

// The same person can have ordered as a guest and with an account, so people are put together by e-mail address.
const people = new Map();
const unresolved = [];
for (const parcel of sent) {
  const order = orders.get(parcel.orderId);
  const customer = order.value?.customerId ? customers.get(order.value.customerId) : null;
  const contact = customer?.value ?? order.value?.guest ?? null;
  if (!contact) {
    unresolved.push({
      orderId: parcel.orderId,
      shipmentId: parcel.id,
      customerId: order.value?.customerId ?? null,
      bottles: parcel.bottles,
      reason: order.error ?? customer?.error ?? "The order has no contact details",
    });
    continue;
  }

  const email = contact.email.trim();
  const key = email.toLowerCase() || `order ${parcel.orderId}`;
  let person = people.get(key);
  if (!person) {
    person = { names: new Map(), email, phones: new Map(), bottles: 0, inTransit: 0 };
    people.set(key, person);
  }
  const name = contact.name.trim();
  addOnce(person.names, name.toLowerCase(), name);
  const phone = contact.phone?.trim();
  if (phone) addOnce(person.phones, phone.replace(/\D/g, "").replace(/^(?:00)?44/, "0").replace(/^00/, "0"), phone);
  person.bottles += parcel.bottles;
  if (parcel.status === "in_transit") person.inTransit += parcel.bottles;
}

const list = [...people.values()]
  .map((p) => ({
    name: [...p.names.values()].join(" / "),
    email: p.email,
    phone: [...p.phones.values()].join(", ") || null,
    bottles: p.bottles,
    inTransit: p.inTransit,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

return {
  batch: batch ?? `${code} is not in the list of batches; all parcels were searched for the code`,
  format: "name | e-mail | phone | bottles",
  people: list.map(
    (p) =>
      `${p.name} | ${p.email} | ${p.phone ?? "no phone"} | ${p.bottles}` +
      (p.inTransit > 0 ? ` (${p.inTransit} of them still in transit)` : ""),
  ),
  peopleCount: list.length,
  bottlesSent: sent.reduce((sum, s) => sum + s.bottles, 0),
  // Parcels whose recipient could not be looked up. They are not in the list above.
  unresolved,
  returnedParcelsLeftOut: { parcels: returned.length, bottles: returned.reduce((sum, s) => sum + s.bottles, 0) },
};
