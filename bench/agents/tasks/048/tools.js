(now) => {
    const colleagues = [
        { id: "u-1042", name: "Helen Marsh", email: "helen.marsh@calderasoft.example", jobTitle: "Key Account Manager", office: "London", timeZone: "Europe/London" },
        { id: "u-1187", name: "Priya Nair", email: "priya.nair@calderasoft.example", jobTitle: "Solution Consultant", office: "London", timeZone: "Europe/London" },
        { id: "u-1190", name: "Priya Nambiar", email: "priya.nambiar@calderasoft.example", jobTitle: "Payroll Specialist", office: "Leeds", timeZone: "Europe/London" },
        { id: "u-1533", name: "Tomasz Zielinski", email: "tomasz.zielinski@calderasoft.example", jobTitle: "Customer Success Lead", office: "Kraków", timeZone: "Europe/Warsaw" },
        { id: "u-1604", name: "Anders Holm", email: "anders.holm@calderasoft.example", jobTitle: "Sales Director Nordics", office: "Copenhagen", timeZone: "Europe/Copenhagen" },
        { id: "u-1711", name: "Tomas Ferreira", email: "tomas.ferreira@calderasoft.example", jobTitle: "Contracts Counsel", office: "Lisbon", timeZone: "Europe/Lisbon" },
    ];
    const accounts = [
        { id: "acc-20817", name: "Nordhavn Regionshospital", segment: "healthcare", city: "Copenhagen", country: "DK", timeZone: "Europe/Copenhagen", ownerId: "u-1042", renewalDate: "2026-11-30" },
        { id: "acc-20844", name: "Turku City Hospital", segment: "healthcare", city: "Turku", country: "FI", timeZone: "Europe/Helsinki", ownerId: "u-1604", renewalDate: "2027-02-28" },
        { id: "acc-21102", name: "University of Wexcombe", segment: "education", city: "Wexcombe", country: "GB", timeZone: "Europe/London", ownerId: "u-1042", renewalDate: "2026-12-31" },
        { id: "acc-21377", name: "Nordkyst Kommune", segment: "government", city: "Bodø", country: "NO", timeZone: "Europe/Oslo", ownerId: "u-1604", renewalDate: null },
    ];
    const timed = (id, title, day, from, to, showAs, location) =>
        ({ id, title, allDay: false, start: day + "T" + from + ":00Z", end: day + "T" + to + ":00Z", showAs, location });
    const wholeDays = (id, title, start, end, showAs) =>
        ({ id, title, allDay: true, start, end, showAs, location: null });
    const calendars = {
        "u-1042": [
            timed("ev-5001", "Forecast call", "2026-09-10", "15:00", "16:00", "busy", "Teams"),
            timed("ev-5002", "Pipeline review", "2026-09-14", "08:30", "09:30", "busy", "Room Thames"),
            timed("ev-5003", "Check-in with legal", "2026-09-14", "12:00", "12:30", "busy", "Teams"),
            timed("ev-5004", "1:1 with Rachel", "2026-09-15", "08:00", "09:00", "busy", "Room Fleet"),
            timed("ev-5005", "Lunch with Wexcombe finance team", "2026-09-15", "12:00", "13:00", "busy", "Bloomsbury"),
            timed("ev-5006", "Team stand-up", "2026-09-16", "08:00", "08:30", "busy", "Teams"),
            timed("ev-5007", "Lunch, can move", "2026-09-16", "11:00", "11:30", "free", null),
            timed("ev-5008", "Contract review Wexcombe", "2026-09-16", "12:00", "12:30", "busy", "Teams"),
            timed("ev-5009", "Quarterly business review", "2026-09-17", "09:00", "10:30", "busy", "Room Thames"),
            timed("ev-5010", "Dentist", "2026-09-18", "13:00", "14:00", "outOfOffice", null),
            timed("ev-5011", "Pipeline review", "2026-09-21", "08:30", "09:30", "busy", "Room Thames"),
        ],
        "u-1187": [
            wholeDays("ev-6101", "Annual leave", "2026-09-11", "2026-09-15", "outOfOffice"),
            timed("ev-6102", "Demo preparation", "2026-09-15", "09:00", "10:30", "busy", null),
            timed("ev-6103", "Tender questions, Leeds", "2026-09-15", "14:00", "15:00", "busy", "Teams"),
            timed("ev-6104", "Workshop with Turku City Hospital", "2026-09-16", "08:00", "10:00", "busy", "Teams"),
            timed("ev-6105", "Partner demo (tbc)", "2026-09-16", "11:00", "12:00", "tentative", "Teams"),
            timed("ev-6106", "Team stand-up", "2026-09-17", "08:00", "08:30", "busy", "Teams"),
            timed("ev-6107", "Product update", "2026-09-18", "10:00", "11:00", "busy", "Teams"),
        ],
        "u-1533": [
            timed("ev-7201", "Onboarding Nordkyst Kommune", "2026-09-14", "09:00", "11:00", "busy", "Teams"),
            timed("ev-7202", "Support escalation review", "2026-09-15", "10:00", "11:30", "busy", "Teams"),
            timed("ev-7203", "Interview candidate", "2026-09-15", "13:30", "14:30", "busy", "Kraków office"),
            timed("ev-7204", "Health score review", "2026-09-16", "10:30", "11:00", "busy", "Teams"),
            wholeDays("ev-7205", "Working from the Warsaw office", "2026-09-17", "2026-09-18", "free"),
            wholeDays("ev-7206", "Day off", "2026-09-18", "2026-09-19", "outOfOffice"),
        ],
        "u-1190": [timed("ev-8001", "Payroll run", "2026-09-15", "08:00", "12:00", "busy", null)],
        "u-1604": [timed("ev-8101", "Board meeting", "2026-09-16", "07:00", "11:00", "busy", "Copenhagen office")],
        "u-1711": [],
    };
    const matches = (list, name) => list.filter(x => x.name.toLowerCase().includes(String(name).toLowerCase().trim())).map(x => ({ ...x }));
    return {
        getMyProfile() {
            return { ...colleagues[0] };
        },
        searchColleagues({ name }) {
            return { colleagues: matches(colleagues, name) };
        },
        searchAccounts({ name }) {
            return { accounts: matches(accounts, name) };
        },
        listCalendarEvents({ colleagueId, from, to }) {
            if (!calendars[colleagueId]) throw new Error("Colleague not found: " + colleagueId);
            if (!/^\d{4}-\d\d-\d\dT.*Z$/.test(from) || !/^\d{4}-\d\d-\d\dT.*Z$/.test(to)) {
                throw new Error("from and to must be UTC times such as 2026-01-31T09:00:00Z");
            }
            const events = calendars[colleagueId].filter(e => e.allDay
                ? e.end > from.slice(0, 10) && e.start <= to.slice(0, 10)
                : e.end.slice(0, 16) > from.slice(0, 16) && e.start.slice(0, 16) < to.slice(0, 16));
            return { events: events.map(e => ({ ...e })) };
        },
    };
}
