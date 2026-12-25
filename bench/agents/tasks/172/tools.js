(now) => {
    const people = {
        "N-0418": "Ingrid Solheim", "N-0533": "Lars Haugen", "N-0287": "Astrid Moen", "N-0611": "Jonas Berge", "N-0702": "Silje Dahl",
    };
    const rows = [
        ["INT-5521", "Grid Planner", "C-9034", "Emil Strand", "+47 412 07 335", "emil.strand@mail.example", ["N-0418", "N-0533"], "2026-05-20T09:00", 45, "Room Fjord", "scheduled"],
        ["INT-5519", "HR Assistant", "C-9012", "Thea Lunde", "+47 938 22 104", "thea.lunde@mail.example", ["N-0702"], "2026-05-20T09:30", 30, "Video call", "scheduled"],
        ["INT-5523", "Grid Planner", "C-9041", "Maja Eriksen", null, "maja.eriksen@mail.example", ["N-0418", "N-0533"], "2026-05-20T10:00", 45, "Room Fjord", "scheduled"],
        ["INT-5530", "Energy Trader", "C-9077", "Ahmed Warsame", "+47 466 51 908", "a.warsame@mail.example", ["N-0287", "N-0418"], "2026-05-20T11:15", 60, "Video call", "scheduled"],
        ["INT-5531", "Energy Trader", "C-9080", "Kristine Aas", "+47 901 36 772", "kristine.aas@mail.example", ["N-0287", "N-0611"], "2026-05-20T12:30", 60, "Room Vidde", "scheduled"],
        ["INT-5526", "Grid Planner", "C-9046", "Henrik Bakke", "+47 454 80 219", "henrik.bakke@mail.example", ["N-0418"], "2026-05-20T13:00", 45, "Room Fjord", "scheduled"],
        ["INT-5528", "Technical Writer", "C-9063", "Olivia Marsh", "+47 925 17 640", "olivia.marsh@mail.example", ["N-0611", "N-0418"], "2026-05-20T14:30", 45, "Video call", "scheduled"],
        ["INT-5527", "Grid Planner", "C-9049", "Sondre Vik", "+47 977 43 051", "sondre.vik@mail.example", ["N-0418", "N-0533"], "2026-05-20T15:30", 45, "Room Fjord", "cancelled"],
        ["INT-5534", "HR Assistant", "C-9015", "Nora Myhre", "+47 480 95 263", "nora.myhre@mail.example", ["N-0702"], "2026-05-21T10:00", 30, "Video call", "scheduled"],
        ["INT-5536", "Grid Planner", "C-9052", "Filip Nygaard", "+47 413 68 827", "filip.nygaard@mail.example", ["N-0418", "N-0533"], "2026-05-22T09:00", 45, "Room Fjord", "scheduled"],
        ["INT-5540", "Energy Trader", "C-9084", "Julie Sand", "+47 992 04 518", "julie.sand@mail.example", ["N-0287"], "2026-05-26T13:00", 60, "Room Vidde", "scheduled"],
        ["INT-5543", "Technical Writer", "C-9066", "Mathias Holm", null, "mathias.holm@mail.example", ["N-0611"], "2026-05-27T10:00", 45, "Video call", "scheduled"],
        ["INT-5544", "HR Assistant", "C-9018", "Ida Fossum", "+47 458 29 346", "ida.fossum@mail.example", ["N-0702"], "2026-05-27T13:00", 30, "Video call", "scheduled"],
    ];
    const interviews = rows.map(([id, jobTitle, candidateId, fullName, mobile, email, panel, start, durationMinutes, location, status]) => ({
        id, jobTitle,
        candidate: { id: candidateId, fullName, mobile, email },
        panel: panel.map(p => ({ employeeId: p, fullName: people[p] })),
        startsAt: start + ":00+02:00", durationMinutes, location, status,
    }));
    // Other appointments: person, day, start and end in minutes after midnight.
    const appointments = [
        ["N-0418", "2026-05-27", 750, 840],
        ["N-0533", "2026-05-27", 660, 720],
        ["N-0287", "2026-05-27", 480, 540],
        ["N-0418", "2026-05-28", 540, 720],
        ["N-0611", "2026-05-27", 780, 840],
    ];
    const minutes = startsAt => Number(startsAt.slice(11, 13)) * 60 + Number(startsAt.slice(14, 16));
    const isBusy = (employeeId, interview, startsAt) => {
        const day = startsAt.slice(0, 10);
        const start = minutes(startsAt);
        const end = start + interview.durationMinutes;
        return appointments.some(([who, date, from, to]) => who === employeeId && date === day && from < end && to > start) ||
            interviews.some(i => i !== interview && i.status === "scheduled" && i.startsAt.slice(0, 10) === day &&
                i.panel.some(p => p.employeeId === employeeId) &&
                minutes(i.startsAt) < end && minutes(i.startsAt) + i.durationMinutes > start);
    };
    let messages = 0;
    const nextMessageId = () => "MSG-" + (30551 + messages++);
    return {
        listInterviews({ from, to }) {
            const found = interviews.filter(i => i.startsAt.slice(0, 10) >= from && i.startsAt.slice(0, 10) <= to);
            found.sort((a, b) => a.startsAt < b.startsAt ? -1 : a.startsAt > b.startsAt ? 1 : 0);
            return { interviews: found.map(i => ({ ...i })) };
        },
        rescheduleInterview({ interviewId, startsAt }) {
            const interview = interviews.find(i => i.id === interviewId);
            if (!interview) throw new Error("Interview not found: " + interviewId);
            if (interview.status !== "scheduled") throw new Error("Interview " + interviewId + " is " + interview.status);
            if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00\+02:00$/.test(startsAt)) throw new Error("startsAt must look like 2026-05-20T09:00:00+02:00");
            const busy = interview.panel.filter(p => isBusy(p.employeeId, interview, startsAt));
            if (busy.length) throw new Error(busy.map(p => p.fullName).join(" and ") + (busy.length > 1 ? " are" : " is") + " busy at " + startsAt);
            interview.startsAt = startsAt;
            return { ...interview };
        },
        sendSms({ to, text }) {
            if (!/^\+[\d ]+$/.test(to)) throw new Error("Invalid mobile number: " + to);
            if (!text || text.length > 320) throw new Error("The text must have 1 to 320 characters");
            return { messageId: nextMessageId() };
        },
        sendEmail({ to, subject, body }) {
            if (!to || to.indexOf("@") < 1) throw new Error("Invalid email address: " + to);
            if (!subject || !body) throw new Error("subject and body are required");
            return { messageId: nextMessageId() };
        },
    };
}
