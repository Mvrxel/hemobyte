(now) => {
    const calendars = [
        { id: "cal_dana", name: "Dana", ownerName: "Dana Whitlock", isMine: true, shared: false },
        { id: "cal_paul", name: "Paul", ownerName: "Paul Whitlock", isMine: false, shared: false },
        { id: "cal_family", name: "Family", ownerName: "Dana Whitlock", isMine: false, shared: true },
    ];

    // calendar, day, from, to, title, location
    const timed = [
        ["cal_dana", "2026-02-11", "08:45", "15:15", "Teaching", "Maple Grove P.S."],
        ["cal_paul", "2026-02-11", "09:00", "17:00", "Site visit Hamilton", "Hamilton"],
        ["cal_family", "2026-02-11", "17:30", "18:15", "Mia swimming", "Community pool"],
        ["cal_dana", "2026-02-12", "08:30", "12:00", "Report card meetings", "Maple Grove P.S."],
        ["cal_paul", "2026-02-12", "09:00", "17:00", "Site visit Hamilton", "Hamilton"],
        ["cal_dana", "2026-02-12", "14:00", "15:00", "Dentist with Mia", "Danforth Dental"],
        ["cal_dana", "2026-02-13", "08:45", "15:15", "Teaching", "Maple Grove P.S."],
        ["cal_paul", "2026-02-13", "10:00", "11:30", "Physio", "Leslieville Physio"],
        ["cal_paul", "2026-02-14", "19:00", "22:00", "Dinner", "Osteria Lina"],
        ["cal_dana", "2026-02-14", "19:00", "22:00", "Dinner", "Osteria Lina"],
        ["cal_family", "2026-02-16", "10:00", "13:00", "Skating with the Okonkwos", "Withrow Park"],
        ["cal_dana", "2026-02-17", "08:45", "15:15", "Teaching", "Maple Grove P.S."],
        ["cal_paul", "2026-02-17", "09:30", "12:45", "Client workshop", "King St W"],
        ["cal_dana", "2026-02-18", "08:45", "15:15", "Teaching", "Maple Grove P.S."],
        ["cal_paul", "2026-02-18", "13:00", "14:30", "Permit office", "City Hall"],
        ["cal_dana", "2026-02-18", "16:00", "17:00", "Staff meeting", "Maple Grove P.S."],
        ["cal_family", "2026-02-18", "17:30", "18:15", "Mia swimming", "Community pool"],
        ["cal_dana", "2026-02-19", "08:45", "15:15", "Teaching", "Maple Grove P.S."],
        ["cal_paul", "2026-02-19", "09:00", "12:00", "Site visit Oshawa", "Oshawa"],
        ["cal_dana", "2026-02-20", "08:45", "12:00", "Teaching", "Maple Grove P.S."],
    ];
    // calendar, first day, last day, title
    const wholeDays = [
        ["cal_family", "2026-02-12", "2026-02-12", "Recycling day"],
        ["cal_family", "2026-02-16", "2026-02-16", "Family Day"],
        ["cal_dana", "2026-02-13", "2026-02-13", "Pay day"],
        ["cal_paul", "2026-02-18", "2026-02-18", "Mum's birthday"],
        ["cal_family", "2026-02-19", "2026-02-19", "Recycling day"],
        ["cal_paul", "2026-02-19", "2026-02-20", "Quarter report due"],
    ];
    const events = [
        ...timed.map(([calendarId, day, from, to, title, location]) => ({ calendarId, title, allDay: false, start: day + "T" + from + ":00-05:00", end: day + "T" + to + ":00-05:00", location })),
        ...wholeDays.map(([calendarId, start, end, title]) => ({ calendarId, title, allDay: true, start, end, location: null })),
    ]
        .map((e, i) => ({ id: "evt_" + (7301 + i * 13), ...e }))
        .sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));

    const visit = (visitId, day, from, to) => ({ visitId, windowStart: day + "T" + from + ":00-05:00", windowEnd: day + "T" + to + ":00-05:00" });
    const jobs = [
        {
            jobNumber: "R-48213", appliance: "Washing machine, front loader, 2021", reportedFault: "Does not drain, error E18", status: "waiting_for_booking",
            offeredVisits: [
                visit("V-90482", "2026-02-12", "08:00", "11:00"),
                visit("V-90488", "2026-02-12", "13:00", "16:00"),
                visit("V-90493", "2026-02-13", "08:00", "11:00"),
                visit("V-90533", "2026-02-20", "13:00", "16:00"),
                visit("V-90506", "2026-02-17", "11:00", "14:00"),
                visit("V-90517", "2026-02-18", "08:00", "11:00"),
                visit("V-90521", "2026-02-19", "13:00", "16:00"),
            ],
            bookedVisit: null, callOutFee: 89,
        },
        {
            jobNumber: "R-41977", appliance: "Dishwasher, built-in, 2019", reportedFault: "Leaks at the door", status: "done", offeredVisits: [],
            bookedVisit: visit("V-77120", "2025-06-04", "08:00", "11:00"), callOutFee: 85,
        },
    ];
    const findJob = jobNumber => {
        const job = jobs.find(j => j.jobNumber === jobNumber);
        if (!job) throw new Error("No repair job with number " + jobNumber);
        return job;
    };
    const copy = job => ({ ...job, offeredVisits: job.offeredVisits.map(v => ({ ...v })) });

    return {
        listCalendars() {
            return { calendars };
        },
        listEvents({ calendarId, from, to }) {
            if (!calendars.some(c => c.id === calendarId)) throw new Error("Calendar not found: " + calendarId);
            const found = events.filter(e => e.calendarId === calendarId && e.start.slice(0, 10) <= to && e.end.slice(0, 10) >= from);
            return { events: found.map(({ id, title, allDay, start, end, location }) => ({ id, title, allDay, start, end, location })) };
        },
        getRepairJob({ jobNumber }) {
            return copy(findJob(jobNumber));
        },
        bookRepairVisit({ jobNumber, visitId }) {
            const job = findJob(jobNumber);
            if (job.status !== "waiting_for_booking") throw new Error("Job " + jobNumber + " cannot be booked, its status is " + job.status);
            const chosen = job.offeredVisits.find(v => v.visitId === visitId);
            if (!chosen) throw new Error("Visit " + visitId + " is not offered for job " + jobNumber);
            job.bookedVisit = chosen;
            job.offeredVisits = [];
            job.status = "booked";
            return copy(job);
        },
    };
}
