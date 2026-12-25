let order = 0;
({ input: { warehouse: "BER-1" }, tools: {
    exportInventory: ({ warehouse }) => JSON.stringify(Array.from({ length: 640 }, (_, n) => ({ sku: "SKU-" + n, name: "Item number " + n, warehouse, aisle: n % 30, quantity: n * 53 % 211, unitCost: (n * 7919 % 9000) / 100, supplier: { id: n % 8, name: "Supplier " + n % 8, leadTimeDays: 5 + n % 8 }, lastCount: "2026-12-01T00:00:00Z", notes: n % 6 ? null : "check the label" }))),
    exportSales: () => JSON.stringify(Array.from({ length: 900 }, (_, n) => ({ id: 50000 + n, sku: "SKU-" + n * n % 640, quantity: 1 + n % 9, at: `2026-11-${10 + n % 20}T12:00:00Z` }))),
    createPurchaseOrder: ({ supplier, total }) => ({ id: "PO-" + ++order, supplier, total, status: "draft" }),
} })
