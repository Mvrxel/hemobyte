const names = ["Nina Park", "Omar Haddad", "Petra Novak", "Quinn Li"], subjects = ["Launch plan", "Contract draft", "Office move", "Bug in the importer", "Quarterly numbers", "Interview notes"];
const lines = ["Thanks for the update.", "Could you send me the final version by 2026-12-DD?", "I looked at the numbers again and they seem fine!", "We need to decide on the vendor before 2027-01-DD.", "Nothing else from my side.", "Please review the attached document.", "The meeting went well."];
({ input: { since: "2026-12-18" }, tools: {
    listThreads: () => Array.from({ length: 12 }, (_, i) => ({ id: "th" + i, subject: subjects[i % 6] + (i > 5 ? " (2)" : ""), unread: true, snippet: lines[i % 7] })),
    getThread: ({ id }) => { const t = Number(id.slice(2)); return { id, messages: Array.from({ length: 2 + t % 4 }, (_, k) => { const n = t * 5 + k, who = names[n % 4];
        return { id: `${id}-${k}`, from: n % 5 ? `"${who}" <${who.split(" ")[0].toLowerCase()}@example.test>` : "robot@example.test", at: "2026-12-19T07:00:00Z",
            body: Array.from({ length: 5 }, (_, s) => lines[(n + s * 3) % 7].replace("DD", String(10 + (n * s) % 19))).join(" ") + "\n\n> " + lines[n % 7] + "\n> " + lines[(n + 1) % 7] + "\n\nBest,\n" + who + "\n--\nSent from my phone. Please do not print." }; }) }; },
    createDraft: ({ subject }) => ({ id: "draft_9", subject }),
} })
