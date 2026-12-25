(now) => {
    const at = (day, time) => day + "T" + time + ":00+01:00";
    const monday = "2026-04-27";
    const tuesday = "2026-04-28";
    const statistics = { reference: "HR-26-0412", title: "Lecturer in Statistics" };
    const geography = { reference: "HR-26-0418", title: "Lecturer in Human Geography" };
    const technician = { reference: "HR-26-0397", title: "Laboratory Technician" };
    const interview = (id, vacancy, candidate, day, start, end, room, panelId, status = "scheduled") =>
        ({ id, vacancy, candidate, start: at(day, start), end: at(day, end), room, panelId, status });
    const interviews = [
        interview("INT-9021", statistics, "Dr Miriam Castellanos", monday, "09:30", "10:15", "Fisher 1.14", "PNL-311"),
        interview("INT-9022", statistics, "Dr Jonas Petrauskas", monday, "10:30", "11:15", "Fisher 1.14", "PNL-311"),
        interview("INT-9023", statistics, "Dr Wen Li Goh", monday, "11:30", "12:15", "Fisher 1.14", "PNL-311"),
        interview("INT-9024", statistics, "Dr Adam Rourke", monday, "12:15", "13:00", "Fisher 1.14", "PNL-311", "withdrawn"),
        interview("INT-9031", geography, "Dr Leila Farahani", monday, "13:30", "14:15", "Fisher 1.16", "PNL-312"),
        interview("INT-9032", geography, "Dr Connor Blyth", monday, "14:30", "15:15", "Fisher 1.16", "PNL-312"),
        interview("INT-9033", geography, "Dr Annika Sundberg", monday, "15:30", "16:15", "Fisher 1.16", "PNL-312"),
        interview("INT-9034", geography, "Dr Tendai Moyo", monday, "16:30", "17:15", "Fisher 1.16", "PNL-312"),
        interview("INT-9040", technician, "Kelly Marsden", tuesday, "10:00", "10:40", "Hooke 0.03", "PNL-309"),
        interview("INT-9041", technician, "Rhys Aldous", tuesday, "11:00", "11:40", "Hooke 0.03", "PNL-309"),
    ];

    const member = (name, email, role, external = false) => ({ name, email, role, external });
    const helen = member("Prof Helen Frayne", "h.frayne@aldermoor.example", "chair");
    const panels = [
        {
            id: "PNL-309", name: "Laboratory Technician, April 2026",
            members: [
                member("Dr Catrin Vaughan", "c.vaughan@aldermoor.example", "chair"),
                member("Mr Paul Etheridge", "p.etheridge@aldermoor.example", "hr"),
            ],
        },
        {
            id: "PNL-311", name: "Lecturer in Statistics, April 2026",
            members: [
                helen,
                member("Prof Anil Deshmukh", "a.deshmukh@aldermoor.example", "member"),
                member("Dr Catrin Vaughan", "c.vaughan@aldermoor.example", "member"),
                member("Prof Olivia Renshaw", "o.renshaw@wharfedale.example", "member", true),
                member("Mr Paul Etheridge", "p.etheridge@aldermoor.example", "hr"),
            ],
        },
        {
            id: "PNL-312", name: "Lecturer in Human Geography, April 2026",
            members: [
                helen,
                member("Prof Owen Tranter", "o.tranter@aldermoor.example", "member"),
                member("Dr Rosa Lindholm", "r.lindholm@aldermoor.example", "member"),
                member("Prof Simon Keating", "simon.keating@northcoast.example", "member", true),
                member("Ms Judith Amadi", "j.amadi@aldermoor.example", "hr"),
            ],
        },
    ];

    // Own entries: title, day, start, end, showAs. All-day entries: title, first day, last day, showAs.
    const own = {
        "h.frayne@aldermoor.example": [
            ["Catch-up with the Dean", monday, "08:45", "09:30", "busy"],
            ["Call with Estates", monday, "12:15", "12:45", "busy"],
            ["Faculty Executive Board", monday, "13:00", "14:00", "busy"],
            ["Research strategy group", tuesday, "10:00", "12:00", "busy"],
        ],
        "a.deshmukh@aldermoor.example": [
            ["PhD supervision: L. Brandt", monday, "11:00", "12:00", "busy"],
            ["Statistics seminar", monday, "14:00", "15:00", "busy"],
        ],
        "c.vaughan@aldermoor.example": [
            ["Exam papers due today", monday, "09:00", "10:00", "free"],
            ["Lab meeting (to be confirmed)", monday, "10:00", "11:00", "tentative"],
            ["STA201 lecture", monday, "13:00", "15:00", "busy"],
        ],
        "p.etheridge@aldermoor.example": [
            ["Payroll cut-off call", monday, "10:15", "10:30", "busy"],
            ["Lunch", monday, "13:00", "13:45", "free"],
        ],
        "o.tranter@aldermoor.example": [
            ["Reading group", monday, "12:30", "13:30", "busy"],
            [null, monday, "16:00", "16:45", "busy"],
        ],
        "r.lindholm@aldermoor.example": [
            ["Field course, Eryri", "2026-04-25", "2026-04-29", "outOfOffice"],
        ],
        "j.amadi@aldermoor.example": [
            ["HR team meeting", monday, "09:30", "10:30", "busy"],
            ["Flexible working request: J. Marsh", monday, "14:15", "14:30", "busy"],
            ["Possible slot for pensions webinar", monday, "15:00", "16:00", "tentative"],
        ],
    };
    const calendars = {};
    let next = 60117;
    for (const email in own) {
        const entries = own[email].map(row => {
            const id = "cal-" + next++;
            return row.length === 4
                ? { id, title: row[0], allDay: true, start: row[1], end: row[2], showAs: row[3], interviewId: null }
                : { id, title: row[0], allDay: false, start: at(row[1], row[2]), end: at(row[1], row[3]), showAs: row[4], interviewId: null };
        });
        interviews.forEach(i => {
            const panel = panels.find(p => p.id === i.panelId);
            if (i.status === "withdrawn" || !panel.members.some(m => m.email === email)) return;
            entries.push({
                id: "cal-" + next++, title: "Interview " + i.vacancy.title + ": " + i.candidate, allDay: false,
                start: i.start, end: i.end, showAs: "busy", interviewId: i.id,
            });
        });
        calendars[email] = entries.sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
    }
    return {
        listInterviews({ date }) {
            return { interviews: interviews.filter(i => i.start.slice(0, 10) === date) };
        },
        getPanel({ panelId }) {
            const found = panels.find(p => p.id === panelId);
            if (!found) throw new Error("Panel not found: " + panelId);
            return found;
        },
        getCalendar({ email, date }) {
            const entries = calendars[email];
            if (!entries) throw new Error("No access to the calendar of " + email);
            return { email, entries: entries.filter(e => e.start.slice(0, 10) <= date && e.end.slice(0, 10) >= date) };
        },
    };
}
