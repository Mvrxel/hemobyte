({ input: { attendees: ["ana@example.test", "ben@example.test", "chloe@example.test", "dev@example.test"], durationMinutes: 45, days: ["2026-12-14", "2026-12-15", "2026-12-16"] }, tools: {
    getEvents: ({ email, day }) => { const n = email.charCodeAt(0) * 7 + Number(day.slice(-2)) * 13, events = []; let at = 540 + n % 20;
        const iso = m => `${day}T${String(m / 60 | 0).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}:00Z`;
        for (let i = 0; i < (day.endsWith("16") ? 3 : 8); i++) { const end = at + 25 + (n + i * 11) % 30; events.push({ id: `${email[0]}${i}`, title: "Meeting " + i, start: iso(at), end: iso(end), status: (n + i) % 7 ? "confirmed" : "cancelled", allDay: false, organizer: email }); at = end + (n * i) % 15; }
        return { email, timezone: "UTC", events }; },
    createEvent: ({ title, start }) => ({ id: "evt_77", title, start, link: "https://calendar.example.test/evt_77" }),
} })
