(now) => {
    const customers = [
        { id: "cust-2207", firstName: "Anna", lastName: "Wrona", phone: "07700 900816", email: "anna.wrona@example.com", postcode: "LS6 2AB" },
        { id: "cust-2208", firstName: "Tomasz", lastName: "Wrona", phone: "07700 900817", email: "t.wrona@example.com", postcode: "LS6 2AB" },
        { id: "cust-1954", firstName: "Tom", lastName: "Wroe", phone: "07700 900731", email: null, postcode: "LS4 2QR" },
        { id: "cust-2316", firstName: "Priti", lastName: "Shah", phone: "07700 900752", email: "priti.shah@example.net", postcode: "LS8 1DP" },
        { id: "cust-2090", firstName: "George", lastName: "Hallam", phone: null, email: "george.hallam@example.org", postcode: "LS16 5JT" },
        { id: "cust-2441", firstName: "Keziah", lastName: "Boyle", phone: "07700 900790", email: "keziah.boyle@example.com", postcode: null },
    ];
    const purchases = [
        ["cust-1954", "bike", "Marlow Road 3, 56 cm, black", "MR3-118204", 890, "2023-03-14", "2023-03-25"],
        ["cust-2207", "bike", "Pennine City 7, 50 cm, green", "PC7-220915", 645, "2023-05-06", "2023-05-06"],
        ["cust-2208", "accessory", "Helmet, size L", null, 59.99, "2023-05-06", "2023-05-06"],
        ["cust-2090", "e_bike", "Marlow Volt Tour, 58 cm", "MVT-004417", 2650, "2024-02-20", "2024-03-09"],
        ["cust-2208", "workshop", "Puncture repair, rear wheel", null, 18, "2024-04-13", "2024-04-13"],
        ["cust-2316", "cargo_bike", "Hodder Family L2, electric, blue", "HFL2-30162", 4495, "2024-06-01", "2024-07-19"],
        ["cust-2208", "cargo_bike", "Hodder Family L2, electric, grey", "HFL2-30871", 4495, "2024-08-24", "2024-10-02"],
        ["cust-2208", "accessory", "Rain cover for Hodder Family", null, 189, "2024-08-24", "2024-11-15"],
        ["cust-2316", "accessory", "Child seat cushion, pair", null, 48, "2024-09-07", "2024-09-07"],
        ["cust-2208", "workshop", "First service, cargo bike", null, 65, "2025-01-18", "2025-01-21"],
        ["cust-2441", "bike", "Pennine Junior 24", "PJ24-51120", 329, "2025-04-12", "2025-04-12"],
        ["cust-2207", "accessory", "Pannier bags, pair", null, 84.5, "2025-06-28", "2025-06-28"],
        ["cust-2208", "part", "Brake pads, front and rear", null, 36, "2025-11-08", "2025-11-08"],
        ["cust-2208", "workshop", "Yearly service, cargo bike", null, 95, "2025-11-08", "2025-11-12"],
        ["cust-2441", "accessory", "Bell, brass", null, 14, "2026-03-21", "2026-03-21"],
        ["cust-2208", "bike", "Pennine Junior 20, red", "PJ20-60388", 289, "2026-07-11", "2026-07-18"],
        ["cust-2090", "part", "Chain, 9-speed", null, 27.5, "2026-08-29", "2026-08-29"],
        ["cust-2207", "accessory", "Phone holder", null, 32, "2026-09-12", null],
    ].map((p, i) => ({
        id: "pur-" + (70144 + i * 211), customerId: p[0], category: p[1], description: p[2], serialNumber: p[3], price: p[4], orderedOn: p[5], collectedOn: p[6],
    }));

    return {
        findCustomers({ name }) {
            const text = name.toLowerCase();
            return { customers: customers.filter(c => (c.firstName + " " + c.lastName).toLowerCase().indexOf(text) >= 0) };
        },
        listPurchases({ customerId }) {
            if (!customers.some(c => c.id === customerId)) throw new Error("Customer not found: " + customerId);
            return { purchases: purchases.filter(p => p.customerId === customerId).reverse() };
        },
    };
}
