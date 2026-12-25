(now) => {
    const people = [
        { id: "p-110", firstName: "Rachel", lastName: "Onwuka", email: "rachel.onwuka@eastfieldtransport.example", department: "Bus Services", external: false },
        { id: "p-114", firstName: "Martin", lastName: "Fell", email: "martin.fell@eastfieldtransport.example", department: "Passenger Information", external: false },
        { id: "p-118", firstName: "Gwen", lastName: "Parry", email: "gwen.parry@eastfieldtransport.example", department: "Ticketing", external: false },
        { id: "p-121", firstName: "Lewis", lastName: "Carmody", email: "lewis.carmody@eastfieldtransport.example", department: "Bus Services", external: false },
        { id: "p-125", firstName: "Nadia", lastName: "Hussain", email: "nadia.hussain@eastfieldtransport.example", department: "Estates", external: false },
        { id: "p-129", firstName: "Stuart", lastName: "Bligh", email: "stuart.bligh@eastfieldtransport.example", department: "Fleet", external: false },
        { id: "p-133", firstName: "Fiona", lastName: "Drummond", email: "fiona.drummond@eastfieldtransport.example", department: "Customer Research", external: false },
        { id: "p-137", firstName: "Colin", lastName: "Abara", email: "colin.abara@eastfieldtransport.example", department: "Rail Infrastructure", external: false },
        { id: "p-140", firstName: "Jude", lastName: "Harker", email: "j.harker@harkerprojects.example", department: "Ticketing", external: true },
        { id: "p-144", firstName: "Beth", lastName: "Lonsdale", email: "beth.lonsdale@eastfieldtransport.example", department: "Accessibility", external: false },
        { id: "p-148", firstName: "Omar", lastName: "Siddiqui", email: "omar.siddiqui@eastfieldtransport.example", department: "Fleet", external: false },
    ];
    // id, name, manager, status, sponsor, start, end, state and health of the February report
    const rows = [
        ["TR-401", "Station Road bus lanes", "p-110", "active", "Director of Operations", "2025-04-01", "2026-06-30", "submitted", "green"],
        ["TR-402", "Real-time displays, phase 2", "p-114", "active", "Director of Customer Services", "2025-09-15", "2026-10-30", null, null],
        ["TR-403", "Ticket machine replacement", "p-118", "active", "Director of Finance", "2025-01-20", "2026-05-29", "submitted", "amber"],
        ["TR-404", "Night bus pilot", "p-121", "active", "Director of Operations", "2025-11-03", "2026-04-30", "draft", "green"],
        ["TR-405", "Depot solar roof", "p-125", "on_hold", "Director of Finance", "2025-06-02", null, null, null],
        ["TR-406", "Cycle parking at stations", "p-110", "active", "Director of Operations", "2026-01-12", "2026-09-25", null, null],
        ["TR-407", "Tram stop lighting", "p-129", "active", "Director of Infrastructure", "2025-10-06", "2026-07-31", "submitted", "green"],
        ["TR-408", "Contactless on ferries", "p-133", "active", "Director of Customer Services", "2025-08-18", "2026-05-15", "submitted", "red"],
        ["TR-409", "Harbour line resignalling", "p-137", "active", "Director of Infrastructure", "2024-05-13", "2027-03-26", null, null],
        ["TR-410", "Accessibility audit of bus stops", "p-144", "active", "Director of Customer Services", "2025-12-01", "2026-08-28", "submitted", "green"],
        ["TR-411", "Driver rest rooms", "p-114", "active", "Director of Operations", "2025-10-20", "2026-06-12", "draft", null],
        ["TR-412", "Park and ride Eastfield North", "p-140", "active", "Director of Infrastructure", "2025-02-10", "2026-11-27", null, null],
        ["TR-413", "Fleet telematics", "p-148", "active", "Director of Operations", "2025-07-07", "2026-04-24", "submitted", "green"],
        ["TR-414", "Timetable data clean-up", "p-121", "closed", "Director of Customer Services", "2025-03-03", "2026-01-30", null, null],
        ["TR-415", "School travel cards", "p-118", "active", "Director of Customer Services", "2025-11-17", "2026-08-14", "submitted", "green"],
        ["TR-416", "Bridge inspection programme", "p-137", "active", "Director of Infrastructure", "2025-01-06", "2026-12-18", "submitted", "amber"],
        ["TR-417", "Lost property system", "p-144", "planned", "Director of Customer Services", "2026-04-13", "2026-10-02", null, null],
        ["TR-418", "Passenger survey 2026", "p-133", "active", "Director of Customer Services", "2026-01-19", "2026-06-26", null, null],
        ["TR-419", "Low emission buses, lot 1", "p-129", "active", "Director of Operations", "2024-09-02", "2026-09-30", "submitted", "amber"],
        ["TR-420", "Low emission buses, lot 2", "p-129", "active", "Director of Operations", "2025-09-01", "2027-09-30", "submitted", "green"],
        ["TR-421", "Wayfinding signs", "p-125", "active", "Director of Customer Services", "2025-10-13", "2026-05-08", "submitted", "green"],
        ["TR-422", "Fare reform", "p-110", "active", "Director of Finance", "2025-05-19", "2026-12-31", "draft", "amber"],
        ["TR-423", "Control room refit", "p-148", "active", "Director of Operations", "2025-12-08", "2026-10-16", null, null],
        ["TR-424", "Winter service contract", "p-144", "on_hold", "Director of Infrastructure", "2025-08-04", null, null, null],
        ["TR-425", "Customer app redesign", "p-125", "active", "Director of Customer Services", "2025-06-16", "2026-07-17", "submitted", "red"],
        ["TR-426", "Level crossing upgrades", "p-118", "active", "Director of Infrastructure", "2025-03-24", "2026-11-13", "submitted", "green"],
        ["TR-427", "Smart ticketing back office", "p-140", "active", "Director of Finance", "2025-04-28", "2026-09-11", "submitted", "amber"],
    ];
    const projects = rows.map(([id, name, managerId, status, sponsor, startDate, endDate]) =>
        ({ id, name, managerId, status, sponsor, startDate, endDate }));

    const reports = [];
    rows.forEach(([id, , , status, , startDate, , state, health], i) => {
        if (startDate < "2026-01-01" && status !== "planned") {
            reports.push({ id: "SR-" + (7100 + i), projectId: id, month: "2026-01", state: "submitted", health: "green", submittedAt: "2026-02-0" + (2 + i % 5) + "T10:" + (10 + i) + ":00Z" });
        }
        if (state) {
            const submittedAt = state === "submitted" ? "2026-03-0" + (2 + i % 5) + "T09:" + (10 + i) + ":00Z" : null;
            reports.push({ id: "SR-" + (7200 + i), projectId: id, month: "2026-02", state, health, submittedAt });
        }
    });

    let sent = 0;
    return {
        listProjects({ status, page = 1 }) {
            const found = projects.filter(p => !status || p.status === status);
            return { projects: found.slice((page - 1) * 20, page * 20), nextPage: page * 20 < found.length ? page + 1 : null };
        },
        listStatusReports({ month }) {
            return { reports: reports.filter(r => r.month === month) };
        },
        getPerson({ personId }) {
            const person = people.filter(p => p.id === personId)[0];
            if (!person) throw new Error("Person not found: " + personId);
            return person;
        },
        sendEmail({ to, subject, body }) {
            if (!to || !subject || !body) throw new Error("Recipient, subject and body are required");
            if (!people.some(p => p.email === to) || to === "j.harker@harkerprojects.example") {
                throw new Error("Message not delivered: mailbox " + to + " does not exist");
            }
            sent++;
            return { messageId: "msg-" + (55300 + sent) };
        },
    };
}
