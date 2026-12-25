(now) => {
    const calendars = [
        { id: "cal_marta", name: "Marta", owner: { name: "Marta Figueira", email: "marta@azulejostudio.example" }, isMine: true, timeZone: "Europe/Lisbon" },
        { id: "cal_ines", name: "Ines", owner: { name: "Ines Carvalho", email: "ines@azulejostudio.example" }, isMine: false, timeZone: "Europe/Lisbon" },
        { id: "cal_room", name: "Meeting room", owner: null, isMine: false, timeZone: "Europe/Lisbon" },
    ];
    // Lisbon is one hour ahead of UTC in all of these weeks.
    const events = [
        ["cal_marta", "Weekly planning", "2026-04-13T08:00:00Z", "2026-04-13T09:30:00Z", "busy", "confirmed", "Studio"],
        ["cal_marta", "Call with the printer", "2026-04-16T14:00:00Z", "2026-04-16T14:30:00Z", "busy", "confirmed", null],
        ["cal_marta", "Weekly planning", "2026-04-20T08:00:00Z", "2026-04-20T09:30:00Z", "busy", "confirmed", "Studio"],
        ["cal_marta", "Client call, Casa do Rio", "2026-04-20T13:00:00Z", "2026-04-20T14:00:00Z", "busy", "confirmed", null],
        ["cal_marta", "Coffee with Rui", "2026-04-20T14:30:00Z", "2026-04-20T15:30:00Z", "busy", "cancelled", "Fabrica, Chiado"],
        ["cal_marta", "Brand workshop, Loja Verde", "2026-04-21T12:00:00Z", "2026-04-21T14:30:00Z", "busy", "confirmed", "Rua da Boavista 84"],
        ["cal_marta", "Dad's birthday", "2026-04-22", "2026-04-23", "free", "confirmed", null],
        ["cal_marta", "Lunch with the accountant", "2026-04-22T11:30:00Z", "2026-04-22T12:30:00Z", "busy", "confirmed", null],
        ["cal_marta", "Photo shoot", "2026-04-23T13:00:00Z", "2026-04-23T17:00:00Z", "busy", "confirmed", "Marvila"],
        ["cal_marta", "Proofs for Loja Verde", "2026-04-24T14:00:00Z", "2026-04-24T15:00:00Z", "busy", "confirmed", null],
        ["cal_marta", "Weekly planning", "2026-04-27T08:00:00Z", "2026-04-27T09:30:00Z", "busy", "confirmed", "Studio"],
        ["cal_ines", "Weekly planning", "2026-04-13T08:00:00Z", "2026-04-13T09:30:00Z", "busy", "confirmed", "Studio"],
        ["cal_ines", "Weekly planning", "2026-04-20T08:00:00Z", "2026-04-20T09:30:00Z", "busy", "confirmed", "Studio"],
        ["cal_ines", "Dentist", "2026-04-20T15:30:00Z", "2026-04-20T16:30:00Z", "busy", "confirmed", null],
        ["cal_ines", "Website review", "2026-04-21T09:00:00Z", "2026-04-21T11:00:00Z", "busy", "confirmed", "Studio"],
        ["cal_ines", "Call with Teresa, Casa do Rio", "2026-04-21T15:00:00Z", "2026-04-21T16:00:00Z", "busy", "confirmed", null],
        ["cal_ines", "Font licence call", "2026-04-22T13:30:00Z", "2026-04-22T14:00:00Z", "busy", "confirmed", null],
        ["cal_ines", "Water the plants", "2026-04-22T16:00:00Z", "2026-04-22T16:15:00Z", "free", "confirmed", null],
        ["cal_ines", "School meeting", "2026-04-23T11:30:00Z", "2026-04-23T12:30:00Z", "busy", "confirmed", null],
        ["cal_ines", "Porto, client visit", "2026-04-24", "2026-04-25", "busy", "confirmed", "Porto"],
        ["cal_ines", "Weekly planning", "2026-04-27T08:00:00Z", "2026-04-27T09:30:00Z", "busy", "confirmed", "Studio"],
        ["cal_room", "Yoga class (neighbours)", "2026-04-21T17:00:00Z", "2026-04-21T18:00:00Z", "busy", "confirmed", null],
        ["cal_room", "Tax adviser", "2026-04-23T09:00:00Z", "2026-04-23T10:00:00Z", "busy", "confirmed", null],
    ].map(([calendarId, title, start, end, showAs, status, location], i) => (
        { calendarId, event: { id: "evt_" + (3300 + i * 7), title, allDay: start.length === 10, start, end, showAs, status, location } }
    ));
    const candidates = [
        { id: "cand_18", name: "Beatriz Lopes", email: "beatriz.lopes@mail.example", appliedFor: "Graphic designer", stage: "screening", city: "Braga", timeZone: "Europe/Lisbon", portfolioUrl: "https://beatrizlopes.example" },
        { id: "cand_21", name: "Kofi Mensah", email: "kofi.mensah@mail.example", appliedFor: "Graphic designer", stage: "interview", city: "Toronto", timeZone: "America/Toronto", portfolioUrl: "https://kofimensah.example/work" },
        { id: "cand_22", name: "Hanna Lindqvist", email: "hanna.l@post.example", appliedFor: "Graphic designer", stage: "interview", city: "Malmö", timeZone: "Europe/Stockholm", portfolioUrl: null },
        { id: "cand_25", name: "Diego Paredes", email: "diego.paredes@mail.example", appliedFor: "Intern", stage: "closed", city: "Lisbon", timeZone: "Europe/Lisbon", portfolioUrl: null },
    ];
    return {
        listCalendars() {
            return calendars.map(c => ({ ...c, owner: c.owner ? { ...c.owner } : null }));
        },
        listEvents({ calendarId, from, to }) {
            if (!calendars.some(c => c.id === calendarId)) throw new Error("Calendar not found: " + calendarId);
            // No event starts or ends close to midnight and none is longer than a day, so the UTC day is the local day.
            return events
                .filter(e => e.calendarId === calendarId)
                .map(e => ({ ...e.event }))
                .filter(e => e.start.slice(0, 10) >= from && e.start.slice(0, 10) <= to);
        },
        searchCandidates({ name }) {
            return candidates.filter(c => c.name.toLowerCase().indexOf(name.toLowerCase()) >= 0).map(c => ({ ...c }));
        },
    };
}
