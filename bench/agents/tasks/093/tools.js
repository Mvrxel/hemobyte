(now) => {
    const contacts = [
        { id: "c-1182", name: "Karen Holm", email: "karen.holm@example.com", phone: "902-555-0147", address: "61 Orchard Lane, Bedford, NS", status: "lead", notes: "Saw us at the farm show. South-facing roof, about 12 years old, wants a battery too." },
        { id: "c-0967", name: "Karen Holmgren", email: "kholmgren@example.net", phone: "902-555-0119", address: "8 Tern Court, Dartmouth, NS", status: "customer", notes: "14 panels, installed May 2024." },
        { id: "c-1175", name: "Bill Doucette", email: "bill.doucette@example.com", phone: "902-555-0162", address: "2290 Prospect Road, Hatchet Lake, NS", status: "customer", notes: null },
        { id: "c-1021", name: "Atlantic Racking Supply", email: "orders@atlanticracking.example", phone: "902-555-0100", address: "40 Payzant Ave, Dartmouth, NS", status: "supplier", notes: "Closed Fridays from noon." },
        { id: "c-1190", name: "Sheila MacIsaac", email: null, phone: "902-555-0188", address: "17 Birch Hill, Sackville, NS", status: "lead", notes: "Prefers phone." },
        { id: "c-1104", name: "Omar Rashid", email: "omar.rashid@example.org", phone: "902-555-0133", address: "305 Purcells Cove Road, Halifax, NS", status: "customer", notes: null },
    ];
    const calendars = [
        { id: "cal_work", name: "Work", mine: true, timeZone: "America/Halifax" },
        { id: "cal_family", name: "Family", mine: true, timeZone: "America/Halifax" },
        { id: "cal_holidays", name: "Holidays in Canada", mine: false, timeZone: "America/Halifax" },
    ];
    const timed = (day, from, to, title, location, status = "confirmed", busy = true) => ({
        title, start: day + "T" + from + ":00-04:00", end: day + "T" + to + ":00-04:00", allDay: false, busy, status, location,
    });
    const days = (from, to, title, busy) => ({ title, start: from, end: to, allDay: true, busy, status: "confirmed", location: null });
    const events = {
        cal_work: [
            timed("2026-01-14", "08:00", "11:30", "Install day 2, Rashid", "305 Purcells Cove Road, Halifax"),
            timed("2026-01-15", "13:00", "14:00", "Quote call, Sheila MacIsaac", null),
            timed("2026-01-16", "08:00", "15:00", "Install, Doucette", "2290 Prospect Road, Hatchet Lake"),
            timed("2026-01-19", "08:00", "09:15", "Inverter swap, Holmgren", "8 Tern Court, Dartmouth"),
            timed("2026-01-19", "10:30", "11:30", "Call with bookkeeper", null),
            timed("2026-01-19", "16:30", "17:00", "Pick up rails", "40 Payzant Ave, Dartmouth"),
            timed("2026-01-20", "08:30", "10:00", "Final inspection, Rashid", "305 Purcells Cove Road, Halifax"),
            timed("2026-01-20", "10:30", "12:00", "Site visit, Veinot", "Lower Sackville", "cancelled"),
            timed("2026-01-20", "12:30", "14:00", "Utility paperwork session", null, "tentative"),
            timed("2026-01-21", "09:00", "10:00", "Supplier demo", "Burnside"),
            timed("2026-01-22", "09:00", "09:45", "Permit office", "Alderney Gate, Dartmouth"),
            timed("2026-01-22", "11:00", "11:15", "Reminder: send December invoices", null, "confirmed", false),
            days("2026-01-23", "2026-01-24", "Home show, Moncton", true),
            timed("2026-01-26", "08:00", "16:00", "Install, Veinot", "Lower Sackville"),
        ],
        cal_family: [
            timed("2026-01-15", "18:30", "20:00", "Hockey, Owen", "Bedford rink"),
            timed("2026-01-19", "12:45", "13:15", "Dentist, Owen", "Sunnyside Mall"),
            timed("2026-01-20", "18:30", "20:00", "Hockey, Owen", "Bedford rink"),
            days("2026-01-22", "2026-01-22", "Nan's birthday", false),
            timed("2026-01-22", "12:15", "13:00", "Parent-teacher meeting", "Basinview school"),
            timed("2026-01-22", "15:30", "16:15", "Pick up Owen", "Basinview school"),
            timed("2026-01-24", "10:00", "12:00", "Swimming, Maya", null),
        ],
        cal_holidays: [
            days("2026-01-01", "2026-01-01", "New Year's Day", false),
            days("2026-02-16", "2026-02-16", "Heritage Day (Nova Scotia)", false),
            days("2026-04-03", "2026-04-03", "Good Friday", false),
        ],
    };
    const drafts = [];
    calendars.forEach(c => {
        events[c.id].forEach((e, i) => { e.id = c.id.slice(4) + "_" + (3301 + i * 9); });
        events[c.id].sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
    });

    return {
        findContacts({ name }) {
            const text = name.toLowerCase();
            return { contacts: contacts.filter(c => c.name.toLowerCase().indexOf(text) >= 0) };
        },
        listCalendars() {
            return { calendars };
        },
        listEvents({ calendarId, from, to }) {
            if (!events[calendarId]) throw new Error("Calendar not found: " + calendarId);
            const day = /^\d\d\d\d-\d\d-\d\d$/;
            if (!day.test(from) || !day.test(to)) throw new Error("from and to must be days, YYYY-MM-DD");
            return { events: events[calendarId].filter(e => e.end.slice(0, 10) >= from && e.start.slice(0, 10) <= to) };
        },
        createDraft({ to, subject, body }) {
            if (!to || to.indexOf("@") < 1) throw new Error("Not a mail address: " + to);
            const draft = { draftId: "draft_" + (77 + drafts.length), to, subject, body };
            drafts.push(draft);
            return { draftId: draft.draftId };
        },
    };
}
