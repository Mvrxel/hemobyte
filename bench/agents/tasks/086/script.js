// Six months before today, 19 November 2026.
const CUTOFF = "2026-05-19";
const MIN_VALUE = 1000;

const warehouses = await tools.listWarehouses({});
const inLeeds = warehouses.filter((w) => /leeds/i.test(`${w.name} ${w.city}`));
const active = inLeeds.filter((w) => w.active);
const chosen = active.length > 0 ? active : inLeeds;
if (chosen.length === 0) {
  return { problem: "No warehouse in Leeds found", warehouses };
}

const readStock = async (warehouse) => {
  const items = [];
  let page = 1;
  while (page !== null) {
    const result = await tools.listStock({ warehouseCode: warehouse.code, page });
    items.push(...result.items);
    page = result.nextPage;
  }
  return items.map((item) => ({ ...item, warehouse: warehouse.name }));
};

const stock = (await Promise.all(chosen.map(readStock))).flat();

const slow = stock
  .map((item) => ({ ...item, valuePence: Math.round(item.onHand * item.unitCost * 100) }))
  .filter(
    (item) =>
      item.firstReceivedOn < CUTOFF &&
      (item.lastPickedOn === null || item.lastPickedOn < CUTOFF) &&
      item.valuePence > MIN_VALUE * 100,
  )
  .sort((a, b) => b.valuePence - a.valuePence || a.bin.localeCompare(b.bin));

return {
  warehouses: chosen.map((w) => ({ code: w.code, name: w.name, active: w.active })),
  itemsChecked: stock.length,
  notPickedSince: CUTOFF,
  count: slow.length,
  totalValue: slow.reduce((sum, item) => sum + item.valuePence, 0) / 100,
  items: slow.map((item) => ({
    ...(chosen.length > 1 ? { warehouse: item.warehouse } : {}),
    bin: item.bin,
    sku: item.sku,
    description: item.description,
    onHand: item.onHand,
    reservedForOrders: item.allocated,
    unitCost: item.unitCost,
    value: item.valuePence / 100,
    lastPickedOn: item.lastPickedOn ?? "never",
    firstReceivedOn: item.firstReceivedOn,
  })),
};
