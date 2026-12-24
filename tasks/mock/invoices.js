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
