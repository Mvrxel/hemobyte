// The host owns the cursor sequence. Keep only one page and the running totals.
export async function run(month) {
    const totals = Object.create(null);
    let cursor = 0;
    do {
        const page = await invoicePage(month, cursor);
        for (const row of page.rows) {
            if (row.paid) totals[row.team] = (totals[row.team] || 0) + row.cents - row.refund;
        }
        cursor = page.next;
    } while (cursor !== null);
    const rows = Object.keys(totals).sort().map(team => ({team, net: totals[team]}));
    const saved = await saveReport(month, rows);
    return {saved, net: rows.reduce((sum, row) => sum + row.net, 0)};
}

export default run;
