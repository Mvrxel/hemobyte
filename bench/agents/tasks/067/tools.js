(now) => {
    const events = [
        { id: "ev_501", name: "U13 v Marsden Park", date: "2026-05-09", type: "match", venue: "Hollins Lane", homeOrAway: "home", startsAt: "10:30", status: "planned" },
        { id: "ev_502", name: "U9 v Oakworth Juniors", date: "2026-05-10", type: "match", venue: "Oakworth Rec", homeOrAway: "away", startsAt: "09:30", status: "planned" },
        { id: "ev_507", name: "U11 training", date: "2026-05-14", type: "training", venue: "Hollins Lane", homeOrAway: "home", startsAt: "18:00", status: "planned" },
        { id: "ev_508", name: "Spring Tournament", date: "2026-05-16", type: "tournament", venue: "Hollins Lane", homeOrAway: "home", startsAt: "09:30", status: "planned" },
        { id: "ev_509", name: "U15 v Fenwick Rovers", date: "2026-05-17", type: "match", venue: "Fenwick Road", homeOrAway: "away", startsAt: "11:00", status: "planned" },
        { id: "ev_512", name: "End of season barbecue", date: "2026-06-06", type: "social", venue: "Clubhouse", homeOrAway: "home", startsAt: "15:00", status: "planned" },
    ];
    const members = {
        m03: ["Martin Yates", "07700 900112"],
        m07: ["Gareth Lowe", "07700 900135"],
        m11: ["Chloe Brennan", null],
        m12: ["Paul Denby", "07700 900141"],
        m18: ["Dave Kirkham", "07700 900156"],
        m21: ["Nisha Patel", "07700 900160"],
        m22: ["Sarah Whitlock", "07700 900163"],
        m25: ["Amira Haddad", "07700 900178"],
        m29: ["Joanne Pike", "07700 900181"],
        m30: ["Keith Rowntree", "07700 900184"],
        m34: ["Helen Frost", null],
        m36: ["Ruth Adeyemi", "07700 900190"],
        m37: ["Linda Shaw", "07700 900192"],
        m41: ["Tony Marsh", "07700 900195"],
        m44: ["Imran Siddiqui", "07700 900197"],
        m46: ["Fiona Blythe", "07700 900199"],
    };
    const jobs = [
        ["ev_508", "Barbecue", "11:00", "14:00", 3, ["m18", "m41", "m44"], []],
        ["ev_508", "Car park", "08:00", "10:00", 3, ["m21", "m18"], []],
        ["ev_508", "Clear-up", "15:30", "16:30", 5, ["m12", "m07"], ["m46"]],
        ["ev_508", "First aid", "09:00", "15:30", 2, ["m29"], ["m30"]],
        ["ev_508", "Pitch set-up", "07:30", "09:00", 4, ["m03", "m07", "m11", "m12"], []],
        ["ev_508", "Registration desk", "08:30", "10:00", 2, ["m22", "m25"], []],
        ["ev_508", "Scores and medals", "13:00", "15:30", 1, ["m25"], []],
        ["ev_508", "Tea bar (afternoon)", "12:00", "15:30", 3, ["m22"], []],
        ["ev_508", "Tea bar (morning)", "09:00", "12:00", 3, ["m34", "m36", "m37"], []],
        ["ev_501", "Tea bar", "10:00", "12:30", 2, ["m34", "m22"], []],
        ["ev_512", "Barbecue", "14:00", "17:00", 3, ["m41"], []],
        ["ev_512", "Bar", "15:00", "19:00", 2, [], []],
    ].map(([eventId, title, startsAt, endsAt, peopleNeeded, signedUp, withdrawn], i) => {
        const helper = (status) => (id) => ({ memberId: id, name: members[id][0], phone: members[id][1], status });
        return {
            id: "job_" + (61 + i), eventId, title, startsAt, endsAt, peopleNeeded,
            helpers: [...withdrawn.map(helper("withdrawn")), ...signedUp.map(helper("signed_up"))],
        };
    });
    return {
        listEvents({ from, to }) {
            return events.filter(e => e.date >= from && e.date <= to).map(e => ({ ...e }));
        },
        listHelperJobs({ eventId }) {
            if (!events.some(e => e.id === eventId)) throw new Error("Event not found: " + eventId);
            return jobs
                .filter(j => j.eventId === eventId)
                .sort((a, b) => (a.title < b.title ? -1 : 1))
                .map(j => ({ ...j, helpers: j.helpers.map(h => ({ ...h })) }));
        },
    };
}
