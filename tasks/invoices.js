"use strict";
const month = "2026-11";
const totals = {};
for (const row of JSON.parse(exportInvoices(month))) {
    if (row.paid) totals[row.team] = (totals[row.team] || 0) + row.cents - row.refund;
}
const rows = Object.keys(totals).sort().map(team => ({team, net: totals[team]}));
const saved = saveReport(month, rows);
const answer = {saved, net: rows.reduce((sum, row) => sum + row.net, 0)};
answer;
