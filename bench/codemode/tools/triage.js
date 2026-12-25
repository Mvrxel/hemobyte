const subjects = ["Payment fails with error 500", "Cannot upload avatar", "Typo on the pricing page", "Slow dashboard", "Export: missing columns!", "Broken link in footer", "Session expires too early", "Emails arrive twice"];
({ input: { project: "WEB" }, tools: {
    listTickets: ({ page, perPage }) => ({ page, hasMore: page < 3, tickets: Array.from({ length: perPage }, (_, i) => { const n = (page - 1) * perPage + i; return {
        id: "WEB-" + (300 + n), title: subjects[n % 8] + (n % 5 === 0 ? "" : " (" + (n * 7 % 60) + ")"), status: "open", labels: ["area:" + ["ui", "api", "billing"][n % 3], "v" + n % 4],
        reporter: { id: n % 17, name: "Reporter " + n % 17 }, updatedAt: `2026-${String(8 + n % 5).padStart(2, "0")}-${10 + n % 18}T09:30:00Z`, description: "Steps: open the page, click the button, wait.\nExpected: it works.\nActual: it does not." }; }) }),
    closeTicket: ({ id }) => { if (id.endsWith("5")) throw new Error("ticket is locked"); return { id, status: "closed" }; },
    addLabel: ({ id, label }) => ({ id, labels: [label] }),
} })
