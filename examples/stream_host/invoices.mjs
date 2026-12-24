export async function run(month) {
    const totals = Object.create(null);
    for (const row of JSON.parse(await exportInvoices(month))) {
        if (row.paid) totals[row.team] = (totals[row.team] || 0) + row.cents - row.refund;
    }
    const rows = Object.keys(totals).sort().map(team => ({team, net: totals[team]}));
    const saved = await saveReport(month, rows);
    return {saved, net: rows.reduce((sum, row) => sum + row.net, 0)};
}
