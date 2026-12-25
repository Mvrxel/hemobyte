const TODAY = "2026-09-18";
const DAY = 24 * 60 * 60 * 1000;
const WARRANTY_YEARS = 2;

// Same date two years on. 29 February becomes 28 February when that year has no 29th.
function warrantyEnd(collectedOn) {
  const [year, month, day] = collectedOn.slice(0, 10).split("-").map(Number);
  const end = new Date(Date.UTC(year + WARRANTY_YEARS, month - 1, day));
  if (end.getUTCMonth() !== month - 1) end.setUTCDate(0);
  return end.toISOString().slice(0, 10);
}

let { customers } = await tools.findCustomers({ name: "Tomasz Wrona" });
if (customers.length === 0) ({ customers } = await tools.findCustomers({ name: "Wrona" }));
const exact = customers.filter(
  (customer) => `${customer.firstName.trim()} ${customer.lastName.trim()}`.toLowerCase() === "tomasz wrona",
);
if (exact.length > 0) customers = exact;
if (customers.length === 0) return { problem: "No customer found under Tomasz Wrona or Wrona" };

const results = await Promise.all(
  customers.map(async (customer) => {
    const { purchases } = await tools.listPurchases({ customerId: customer.id });
    const cargoBikes = purchases
      .filter((purchase) => purchase.category === "cargo_bike")
      .map((bike) => {
        const details = {
          description: bike.description,
          serialNumber: bike.serialNumber,
          orderedOn: bike.orderedOn,
          collectedOn: bike.collectedOn,
        };
        if (bike.collectedOn === null) {
          return { ...details, note: "Not collected yet according to the records, so the warranty has not started" };
        }
        const lastDay = warrantyEnd(bike.collectedOn);
        const daysLeft = Math.round((Date.parse(lastDay) - Date.parse(TODAY)) / DAY);
        return {
          ...details,
          lastWarrantyDay: lastDay,
          coveredToday: daysLeft >= 0,
          ...(daysLeft >= 0 ? { daysLeft } : { daysOver: -daysLeft }),
        };
      });
    return {
      customer: `${customer.firstName} ${customer.lastName}`,
      phone: customer.phone,
      postcode: customer.postcode,
      cargoBikes,
      // Only needed when no cargo bike is on record: it may be filed under another category.
      ...(cargoBikes.length === 0 && {
        otherBikes: purchases
          .filter((purchase) => purchase.category === "bike" || purchase.category === "e_bike")
          .map(({ category, description, serialNumber, orderedOn, collectedOn }) => ({
            category,
            description,
            serialNumber,
            orderedOn,
            collectedOn,
            lastWarrantyDay: collectedOn === null ? null : warrantyEnd(collectedOn),
          })),
      }),
    };
  }),
);

const withCargoBike = results.filter((result) => result.cargoBikes.length > 0);
return {
  today: TODAY,
  // More than one entry means that several customers match and the right one has to be picked.
  matches: withCargoBike.length > 0 ? withCargoBike : results,
};
