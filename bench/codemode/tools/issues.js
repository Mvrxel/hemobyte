const titles = ["Login form loses input on refresh", "Crash when the export has no rows", "Wrong total in the weekly report", "Search ignores accents", "Upload stalls at 99%", "Dark mode flickers on load"];
({ tools: {
    getCurrentUser: () => ({ login: "mira", name: "Mira Okafor", email: "mira@example.test", teams: ["web", "platform"] }),
    searchIssues: ({ limit, state }) => ({ total: 6, items: titles.slice(0, limit).map((title, i) => ({
        number: 4100 + i * 37, title, state, labels: ["bug", "p" + (1 + i % 3), "area/web"], createdAt: `2026-0${9 - i}-1${i}T08:0${i}:00Z`, author: "user" + i * 13, comments: i * 2 })) }),
    listComments: ({ issue }) => Array.from({ length: 4 }, (_, i) => ({ id: issue * 10 + i, author: "user" + i, createdAt: `2026-10-0${i + 1}T10:00:00Z`,
        body: `I can reproduce this on version 3.${i}. It happens every time I press the button twice, and only in Firefox.` })),
} })
