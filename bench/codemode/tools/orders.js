const categories = ["books", "garden", "kitchen", "music", "office", "sport", "toys"], countries = ["DE", "FR", "JP", "BR", "CA"];
({ input: { customerIds: Array.from({ length: 8 }, (_, i) => "cus_" + (1040 + i * 17)), since: "2026-09-01" }, tools: {
    getCustomer: ({ id }) => { const n = Number(id.slice(4)); return { id, name: "Customer " + n, email: `c${n}@example.test`, phone: null, address: { street: n + " High Street", city: "City " + n % 9, country: countries[n % 5] }, tags: ["retail", n % 2 ? "vip" : "new"], createdAt: "2024-03-0" + (1 + n % 9) }; },
    listOrders: ({ customerId }) => { const n = Number(customerId.slice(4)); return { hasMore: false, orders: Array.from({ length: 6 + n % 7 }, (_, i) => ({
        id: `ord_${n}_${i}`, customerId, status: (n + i) % 6 ? "paid" : "refunded", currency: "EUR", placedAt: `2026-${10 + i % 3}-${10 + (n + i * 3) % 18}T12:00:00Z`,
        lines: Array.from({ length: 1 + (n + i) % 4 }, (_, k) => ({ sku: "SKU-" + (n * 7 + i * 3 + k) % 500, category: categories[(n + i * 2 + k) % 7], quantity: 1 + (i + k) % 3, unitPrice: ((n * 31 + i * 17 + k * 7) % 9000) / 100 })) })) }; },
    saveReport: ({ title, markdown }) => ({ id: "rep_1", title, bytes: markdown.length }),
} })
