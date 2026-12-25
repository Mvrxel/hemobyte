const first = ["Ada", "Bo", "Cleo", "Dan", "Eve", "Finn", "Gus"], last = ["Meyer", "Okoye", "Silva", "Tanaka", null];
({ tools: {
    listCrmContacts: () => ({ contacts: Array.from({ length: 64 }, (_, n) => ({ id: "crm_" + n, email: (n % 3 ? "" : " ") + `User${n}@Example.test`, firstName: first[n % 7], lastName: last[n % 5], company: { id: n % 9, name: "Company " + n % 9 }, segments: ["s" + n % 3, "all"], createdAt: "2025-05-05" })) }),
    listSubscribers: ({ list }) => ({ list, subscribers: Array.from({ length: 62 }, (_, i) => { const n = i + 8; return { id: 900 + n, email: `user${n}@example.test`, name: [first[n % 7], n % 11 ? last[n % 5] : "Old"].filter(Boolean).join(" "), tags: n % 6 ? ["all", "s" + n % 3] : ["all"], opens: n * 3 }; }) }),
    createSubscriber: ({ email }) => { if (email.startsWith("user5@")) throw new Error("address is blocked: " + email); return { id: 2000, email }; },
    updateSubscriber: ({ id }) => ({ id, updated: true }),
    deleteSubscriber: ({ id }) => ({ id, deleted: true }),
} })
