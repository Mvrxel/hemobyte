// Records with one shape: create, read, update, group and total them, as reporting code does.
const regions = ["north", "south", "east", "west"], kinds = ["new", "used", "rental"];
function makeSale(i) {
    return { id: i, region: regions[i % 4], kind: kinds[i % 3], units: i % 9 + 1, cents: i * 7919 % 50000, discount: 0, tax: 0, net: 0 };
}
const lines = [];
for (let round = 0; round < 9; round++) {
    const sales = [];
    for (let i = 0; i < 9000; i++) sales.push(makeSale(i + round));
    for (const sale of sales) {
        const gross = sale.units * sale.cents;
        sale.discount = sale.units > 5 ? Math.floor(gross / 20) : 0;
        sale.tax = Math.floor((gross - sale.discount) * (sale.kind === "rental" ? 5 : 23) / 100);
        sale.net = gross - sale.discount + sale.tax;
    }
    const groups = {};
    for (const sale of sales) {
        const group = groups[sale.region] ??= { count: 0, net: 0, tax: 0, best: null };
        group.count++;
        group.net += sale.net;
        group.tax += sale.tax;
        if (group.best === null || sale.net > group.best.net) group.best = sale;
    }
    for (const region of regions) {
        const { count, net, tax, best } = groups[region];
        lines.push(`${region} ${count} ${net} ${tax} ${best.id}`);
    }
}
print(lines.join("\n"));
