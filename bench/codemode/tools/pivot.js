const regions = ["north", "south", "east", "west", "central", "online"], channels = ["store", "web", "partner", "phone"];
({ input: { year: 2026 }, tools: { runQuery: ({ sql }) => sql.includes("FROM sales")
    ? { columns: ["region", "month", "channel", "revenue", "units"].map((name, id) => ({ id, name, type: id % 2 ? "int" : "text" })), rowCount: 1152, rows: Array.from({ length: 1152 }, (_, n) => [regions[n % 6], 1 + (n / 24 | 0) % 12, channels[(n / 6 | 0) % 4], (n * 7919 % 500000) / 100 + n, 1 + n * 13 % 60]) }
    : { columns: [{ name: "region" }, { name: "target" }], rowCount: 5, rows: regions.slice(0, 5).map((r, i) => [r, 400000 + i * 60000]) } } })
