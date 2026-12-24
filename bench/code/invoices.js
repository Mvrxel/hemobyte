// tasks/invoices.js with awaited tools: parse a JSON export, total it per team and save a report.
runScripts(1100, i => `"use strict";
const month = "2026-${String(i % 12 + 1).padStart(2, "0")}";
const totals = {};
for (const row of JSON.parse(await exportInvoices(month))) {
    if (row.paid) totals[row.team] = (totals[row.team] || 0) + row.cents - row.refund;
}
const rows = Object.keys(totals).sort().map(team => ({team, net: totals[team]}));
const saved = await saveReport(month, rows);
const answer = {saved, net: rows.reduce((sum, row) => sum + row.net, 0)};
return answer;`, i => ({
    exportInvoices: month => JSON.stringify(Array.from({ length: 12 }, (_, n) => ({
        team: ["west", "east", "north"][n % 3], paid: n % 5 !== 0, cents: 100 * n + i + Number(month.slice(5)), refund: n % 4 ? 0 : 70
    }))),
    saveReport: (month, rows) => rows.length
}));
