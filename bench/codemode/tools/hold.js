({ input: { status: "open" }, tools: {
    listOrders: () => ({ orders: Array.from({ length: 160 }, (_, n) => ({ id: "ord_" + n, customer: { id: n % 31, name: "Customer " + n % 31 }, ageInDays: n * 7 % 60, total: n * 37 % 900 / 4, items: [{ sku: "S" + n % 50, quantity: 1 + n % 3 }] })) }),
    askForApproval: () => ({ approved: true }),
} })
