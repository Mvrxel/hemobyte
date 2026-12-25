(now) => {
    const teams = [
        { id: "T-5521", name: "Westbury Rovers U9", ageGroup: "U9", league: "Avon Vale Mini League" },
        { id: "T-5534", name: "Westbury Rovers U12", ageGroup: "U12", league: "Avon Vale Youth League, Division 2" },
    ];
    const grounds = {
        "Westbury Rovers": { name: "Penleigh Park", address: "Penleigh Road, Westbury BA13 3PH" },
        "Thornbury Town": { name: "Mundy Playing Fields", address: "Kington Lane, Thornbury BS35 1NA" },
        "Melksham Colts": { name: "Oakfield Ground", address: "Eastern Way, Melksham SN12 7GU" },
        "Frome Juniors": { name: "Badgers Hill", address: "Berkley Road, Frome BA11 2EH" },
        "Keynsham Albion": { name: "Crown Field", address: "Bristol Road, Keynsham BS31 2BE" },
        "Corsham Youth": { name: "Southbank", address: "Lacock Road, Corsham SN13 9HS" },
        "Radstock Wanderers": { name: "Southfields Recreation Ground", address: "Southfield, Radstock BA3 3NZ" },
        "Calne United": { name: "Bremhill View", address: "Lickhill Road, Calne SN11 9DD" },
    };
    const fixtureRows = {
        "T-5534": [
            ["2026-09-05", "10:30", "Westbury Rovers", "Melksham Colts", "A. Pike"],
            ["2026-09-12", "11:15", "Thornbury Town", "Westbury Rovers", "J. Osei"],
            ["2026-09-19", "10:30", "Westbury Rovers", "Frome Juniors", null],
            ["2026-09-26", "09:45", "Keynsham Albion", "Westbury Rovers", "L. Marsh"],
            ["2026-10-03", "10:30", "Westbury Rovers", "Corsham Youth", null],
            ["2026-10-11", "14:00", "Radstock Wanderers", "Westbury Rovers", null],
            ["2026-10-17", "10:30", "Westbury Rovers", "Calne United", "A. Pike"],
            ["2026-10-31", "12:00", "Melksham Colts", "Westbury Rovers", null],
            ["2026-11-07", "10:30", "Westbury Rovers", "Thornbury Town", null],
            [null, null, "Frome Juniors", "Westbury Rovers", null],
            ["2026-11-14", "10:30", "Westbury Rovers", "Keynsham Albion", null],
            ["2026-11-21", "13:20", "Corsham Youth", "Westbury Rovers", null],
            ["2026-11-29", "10:30", "Westbury Rovers", "Radstock Wanderers", null],
            ["2026-12-05", "11:00", "Calne United", "Westbury Rovers", null],
        ],
        "T-5521": [
            ["2026-09-06", "09:30", "Westbury Rovers", "Calne United", null],
            ["2026-09-20", "09:30", "Corsham Youth", "Westbury Rovers", null],
            ["2026-10-04", "09:30", "Westbury Rovers", "Frome Juniors", null],
        ],
    };
    const events = [
        { id: "cal-9001", title: "Friendly v Bradford Stags", type: "match", start: "2026-08-15T10:00", end: "2026-08-15T12:00", location: "Penleigh Park", notes: null, createdBy: "Gareth Mills" },
        { id: "cal-9014", title: "Match Melksham (home)", type: "match", start: "2026-09-05T09:45", end: "2026-09-05T12:00", location: "Penleigh Park", notes: "Bring both kits", createdBy: "Gareth Mills" },
        { id: "cal-9015", title: "Match Thornbury away", type: "match", start: "2026-09-12T09:45", end: "2026-09-12T12:00", location: "Thornbury", notes: "Lifts: ask Priya", createdBy: "Gareth Mills" },
        { id: "cal-9022", title: "End of summer barbecue", type: "social", start: "2026-09-19T15:00", end: "2026-09-19T18:00", location: "Clubhouse", notes: null, createdBy: "Priya Nair" },
        { id: "cal-9023", title: "Keynsham away", type: "match", start: "2026-09-26T09:00", end: "2026-09-26T11:15", location: "Crown Field, Keynsham", notes: null, createdBy: "Gareth Mills" },
        { id: "cal-9031", title: "Kit photo", type: "other", start: "2026-10-03T09:30", end: "2026-10-03T09:45", location: "Penleigh Park", notes: "Blue shirts", createdBy: "Priya Nair" },
        { id: "cal-9040", title: "Christmas party", type: "social", start: "2026-12-11T17:00", end: "2026-12-11T19:30", location: "Clubhouse", notes: null, createdBy: "Priya Nair" },
    ];
    const tuesdays = ["2026-08-25", "2026-09-01", "2026-09-08", "2026-09-15", "2026-09-22", "2026-09-29", "2026-10-06", "2026-10-13", "2026-10-20", "2026-11-03", "2026-11-10", "2026-11-17", "2026-11-24", "2026-12-01"];
    tuesdays.forEach((day, i) => {
        events.push({ id: "cal-" + (9100 + i), title: "Training", type: "training", start: day + "T17:30", end: day + "T18:45", location: "Penleigh Park", notes: null, createdBy: "Gareth Mills" });
    });
    let nextId = 9200;
    const copy = e => ({ id: e.id, title: e.title, type: e.type, start: e.start, end: e.end, location: e.location, notes: e.notes, createdBy: e.createdBy });
    const isDate = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
    const checkTimes = (start, end) => {
        for (const t of [start, end]) {
            if (typeof t !== "string" || !/^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/.test(t)) throw new Error("start and end must look like 2026-01-31T18:00");
        }
        if (end <= start) throw new Error("end must be after start");
    };
    return {
        listMyTeams() {
            return { teams };
        },
        listFixtures({ teamId }) {
            const team = teams.filter(t => t.id === teamId)[0];
            if (!team) throw new Error("No team with id " + teamId);
            const fixtures = fixtureRows[teamId].map(([date, kickOff, home, away, referee], i) => ({
                id: "F-" + teamId.slice(2) + "-" + (i + 1),
                matchday: i + 1,
                homeTeam: home + " " + team.ageGroup,
                awayTeam: away + " " + team.ageGroup,
                date,
                kickOff,
                ground: grounds[home],
                status: date ? "scheduled" : "postponed",
                referee,
            }));
            return { season: "Autumn 2026", publishedAt: "2026-08-17", fixtures };
        },
        listEvents({ from, to }) {
            if (!isDate(from) || !isDate(to)) throw new Error("from and to must be dates like 2026-01-31");
            const found = events.filter(e => e.start.slice(0, 10) >= from && e.start.slice(0, 10) <= to);
            found.sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
            return { events: found.map(copy) };
        },
        createEvent({ title, type, start, end, location = null, notes = null }) {
            if (typeof title !== "string" || title.trim() === "") throw new Error("title is missing");
            if (["match", "training", "social", "other"].indexOf(type) < 0) throw new Error("Unknown type " + type);
            checkTimes(start, end);
            const event = { id: "cal-" + nextId, title, type, start, end, location, notes, createdBy: "Gareth Mills" };
            nextId += 1;
            events.push(event);
            return { event: copy(event) };
        },
        updateEvent({ eventId, title, start, end, location, notes }) {
            const event = events.filter(e => e.id === eventId)[0];
            if (!event) throw new Error("No event with id " + eventId);
            checkTimes(start === undefined ? event.start : start, end === undefined ? event.end : end);
            if (title !== undefined) event.title = title;
            if (start !== undefined) event.start = start;
            if (end !== undefined) event.end = end;
            if (location !== undefined) event.location = location;
            if (notes !== undefined) event.notes = notes;
            return { event: copy(event) };
        },
    };
}
