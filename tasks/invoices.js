const exportInvoices = tool("exportInvoices", () => `[
    {"team":"west","paid":true,"cents":4200,"refund":700},
    {"team":"east","paid":false,"cents":12500,"refund":0},
    {"team":"west","paid":true,"cents":525,"refund":0},
    {"team":"east","paid":true,"cents":2400,"refund":400}
]`);
const saveReport = tool("saveReport", (month, rows) => {
    write("reports/" + month, rows);
    return rows.length;
});

const month = "2026-11";
const totals = {};
for (const row of JSON.parse(exportInvoices(month))) {
    if (row.paid) totals[row.team] = (totals[row.team] || 0) + row.cents - row.refund;
}
const rows = Object.keys(totals).sort().map(team => ({team, net: totals[team]}));
const saved = saveReport(month, rows);
complete({saved, net: rows.reduce((sum, row) => sum + row.net, 0)});
